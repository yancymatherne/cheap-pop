import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, test } from "vitest";
import { Temporal } from "@cheap-pop/core";
import { readExport, type ExportRead } from "../export/read";
import { StoreLocationError, enclosingRepo, localDataDir, resolveStorePath } from "./path";
import { openMemoryStore, openStore, type Store } from "./store";

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, "../fixtures/exports", name), "utf8");
const android = () => readExport(fixture("android-us.txt"), { timeZone: "America/Los_Angeles" });
const later = () => readExport(fixture("android-later.txt"), { timeZone: "America/Los_Angeles" });
const lines = (...texts: string[]): ExportRead =>
  readExport(texts.map((text) => `12/13/26, 9:14 AM - Dave: ${text}`).join("\n"), {
    timeZone: "UTC",
  });

const temp: string[] = [];
const tempDir = () => {
  const dir = mkdtempSync(join(tmpdir(), "cheap-pop-test-"));
  temp.push(dir);
  return dir;
};
afterEach(() => {
  for (const dir of temp.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** The stored messages without the ids, which say only which import saw them first and last. */
const content = (store: Store) =>
  store
    .messages()
    .map(({ id: _id, firstImportId: _first, lastImportId: _last, ...message }) => message);

describe("importing", () => {
  test("stores every message of an export", () => {
    const store = openMemoryStore();
    const summary = store.importExport("android-us.txt", android());

    expect(summary).toEqual({ importId: 1, read: 11, added: 11, alreadyStored: 0 });
    // The two identical "lol" messages share one row with a count of 2.
    expect(store.messages()).toHaveLength(10);
    expect(store.messages().reduce((sum, message) => sum + message.occurrences, 0)).toBe(11);
  });

  test("importing the same export again adds nothing", () => {
    const store = openMemoryStore();
    store.importExport("android-us.txt", android());
    const before = content(store);

    const again = store.importExport("android-us.txt", android());

    expect(again).toMatchObject({ read: 11, added: 0, alreadyStored: 11 });
    expect(content(store)).toEqual(before);
  });

  test("an overlapping export from another phone adds only what is new", () => {
    const store = openMemoryStore();
    store.importExport("android-us.txt", android());

    const summary = store.importExport("android-later.txt", later());

    // The later export repeats six messages and has two newer ones.
    expect(summary).toMatchObject({ read: 8, added: 2, alreadyStored: 6 });
    expect(store.messages().at(-1)?.text).toBe("ok that one was hard");
  });

  test("the order of imports does not change the result", () => {
    const first = openMemoryStore();
    first.importExport("a", android());
    first.importExport("b", later());
    const second = openMemoryStore();
    second.importExport("b", later());
    second.importExport("a", android());
    expect(content(second)).toEqual(content(first));
  });

  test("a partial export never removes messages", () => {
    const store = openMemoryStore();
    store.importExport("full", lines("one", "two", "three"));

    store.importExport("partial", lines("three"));

    expect(store.messages().map((message) => message.text)).toEqual(["one", "two", "three"]);
  });

  test("repeats within a minute keep the larger count across imports", () => {
    const store = openMemoryStore();
    store.importExport("a", lines("lol", "lol"));

    expect(store.importExport("b", lines("lol")).added).toBe(0);
    expect(store.messages()[0]?.occurrences).toBe(2);
    expect(store.importExport("c", lines("lol", "lol", "lol")).added).toBe(1);
    expect(store.messages()[0]?.occurrences).toBe(3);
  });

  test("the same text from another sender or minute is a different message", () => {
    const store = openMemoryStore();
    const read = readExport(
      "12/13/26, 9:14 AM - Dave: lol\n12/13/26, 9:14 AM - Mel: lol\n12/13/26, 9:15 AM - Dave: lol",
      { timeZone: "UTC" },
    );

    expect(store.importExport("a", read).added).toBe(3);
    expect(store.messages()).toHaveLength(3);
  });

  test("records each import", () => {
    const store = openMemoryStore();
    store.importExport("android-us.txt", android(), Temporal.Instant.from("2026-12-14T10:00:00Z"));
    store.importExport("android-later.txt", later(), Temporal.Instant.from("2026-12-15T10:00:00Z"));

    expect(store.imports()).toEqual([
      {
        id: 1,
        file: "android-us.txt",
        timeZone: "America/Los_Angeles",
        messageCount: 11,
        addedCount: 11,
        importedAt: "2026-12-14T10:00:00.000Z",
      },
      {
        id: 2,
        file: "android-later.txt",
        timeZone: "America/Los_Angeles",
        messageCount: 8,
        addedCount: 2,
        importedAt: "2026-12-15T10:00:00.000Z",
      },
    ]);
  });
});

describe("the store file", () => {
  test("is created with its folder and keeps messages between runs", () => {
    const path = join(tempDir(), "nested", "raw.sqlite");

    const first = openStore(path);
    first.importExport("android-us.txt", android());
    first.close();

    expect(existsSync(path)).toBe(true);
    const second = openStore(path);
    expect(second.messages()).toHaveLength(10);
    expect(second.importExport("android-us.txt", android()).added).toBe(0);
    second.close();
  });

  test("drops the unused player column from an older store and keeps its messages", () => {
    const path = join(tempDir(), "raw.sqlite");
    const store = openStore(path);
    store.importExport("android-us.txt", android());
    store.close();
    const old = new DatabaseSync(path);
    old.exec("ALTER TABLE messages ADD COLUMN player TEXT;");
    old.close();

    const reopened = openStore(path);
    expect(reopened.messages()).toHaveLength(10);
    reopened.close();
    const db = new DatabaseSync(path);
    const columns = db.prepare("SELECT name FROM pragma_table_info('messages')").all();
    db.close();
    expect(columns.map((column) => column["name"])).not.toContain("player");
  });
});

describe("where the store may live", () => {
  test("defaults to ~/.cheap-pop/raw.sqlite", () => {
    expect(localDataDir({})).toBe(join(homedir(), ".cheap-pop"));
    expect(resolveStorePath(undefined, {})).toBe(join(homedir(), ".cheap-pop", "raw.sqlite"));
  });

  test("CHEAP_POP_HOME moves it", () => {
    const dir = tempDir();

    expect(resolveStorePath(undefined, { CHEAP_POP_HOME: dir })).toBe(join(dir, "raw.sqlite"));
  });

  test("an explicit path outside any repository is allowed", () => {
    const path = join(tempDir(), "raw.sqlite");

    expect(resolveStorePath(path)).toBe(path);
  });

  test("this repository is recognised as one", () => {
    expect(enclosingRepo(import.meta.dirname)).not.toBeNull();
    expect(enclosingRepo(tmpdir())).toBeNull();
  });

  test.each([
    ["the repo root", "../../../../raw.sqlite"],
    ["a folder deep in the repo", "./raw.sqlite"],
    ["the data folder", "../../../../data/raw.sqlite"],
    ["a folder in the repo that does not exist yet", "../../../../not/yet/there/raw.sqlite"],
  ])("refuses %s", (_where, relative) => {
    const path = join(import.meta.dirname, relative);

    expect(() => resolveStorePath(path)).toThrow(StoreLocationError);
    expect(() => openStore(path)).toThrow("must stay outside any repository");
    expect(existsSync(path)).toBe(false);
  });

  test("refuses CHEAP_POP_HOME pointing into the repo", () => {
    expect(() => resolveStorePath(undefined, { CHEAP_POP_HOME: import.meta.dirname })).toThrow(
      StoreLocationError,
    );
  });
});
