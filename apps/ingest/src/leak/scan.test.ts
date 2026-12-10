import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { openStore } from "../store/store";
import { PATTERN_RULES, isFictionalNumber, nameRule } from "./patterns";
import {
  LeakError,
  assertNoLeaks,
  filesToScan,
  isScanned,
  leakRules,
  privateNames,
  scanFiles,
  scanStaged,
  scanText,
} from "./scan";

// Numbers here are from ranges reserved for drama (UK 020 7946 0xxx), so they are not
// real, but they are not in the allowed fictional ranges either: the scan must flag them.
const rules = (text: string) => scanText(text, PATTERN_RULES).map((f) => f.rule);

function tempDir(): string {
  return mkdtempSync(join(tmpdir(), "leak-"));
}

function write(path: string, content: string): void {
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, content);
}

describe("pattern rules", () => {
  test.each([
    "+44 20 7946 0123",
    "+442079460123",
    "020 7946 0123",
    "(020) 7946-0123",
    '"sender": "+44 20 7946 0999"',
  ])("flags a phone number: %s", (text) => {
    expect(rules(text)).toEqual(["phone-number"]);
  });

  test.each([
    "+1 (555) 010-1234",
    "+1 312 555 0199",
    "07700 900123",
    "+44 7700 900999",
    '"date": "2026-12-07"',
    "2026-12-07T13:05:00Z",
    "2025-01-01 2026-12-31",
    "693 / 1,000",
    "Puzzle #1275",
    '"points": 69.3, "score": 693',
    "12/13/26, 9:14 AM - Dave: hi",
    '"id": "p_dave01"',
  ])("lets through %s", (text) => {
    expect(rules(text)).toEqual([]);
  });

  test("flags WhatsApp mentions, wrapped or bare", () => {
    expect(rules("nice one @\u2068~Jo\u2069!")).toEqual(["mention"]);
    expect(rules("@447700900123 nice")).toEqual(["mention"]);
  });

  test("flags long hex strings, such as hashed numbers", () => {
    expect(rules('"player": "5d41402abc4b2a76b9719d911017c592"')).toEqual(["hash"]);
    expect(rules(`"id": "${"ab12".repeat(16)}"`)).toEqual(["hash"]);
  });

  test("knows the fictional ranges", () => {
    expect(isFictionalNumber("+1 (312) 555-0100")).toBe(true);
    expect(isFictionalNumber("+1 (312) 555-0200")).toBe(false);
    expect(isFictionalNumber("+1 (555) 010-1234")).toBe(true);
    expect(isFictionalNumber("+44 7700 900000")).toBe(true);
    expect(isFictionalNumber("+44 7700 901000")).toBe(false);
  });
});

describe("name rules", () => {
  test("match the whole name, ignoring case and spacing", () => {
    const rule = [nameRule("Mel Jones")];

    expect(scanText("by MEL  jones today", rule)).toHaveLength(1);
    expect(scanText("Melanie Jones", rule)).toEqual([]);
    expect(scanText("Mel Jonesy", rule)).toEqual([]);
  });

  test("report masked matches, never the name itself", () => {
    const [finding] = scanText("x\nMel Jones", [nameRule("Mel Jones")], "data/a.json");

    expect(finding).toEqual({
      file: "data/a.json",
      line: 2,
      rule: "private-name",
      masked: "aaa aaaaa",
    });
  });
});

describe("privateNames", () => {
  test("collects senders and mentioned names, but not published names or short ones", () => {
    const home = tempDir();
    write(
      join(home, "aliases.yaml"),
      [
        "players:",
        "  p_mel002:",
        "    name: Mel",
        "    slugs: [mel]",
        '    senders: ["Mel Jones", "Mel"]',
      ].join("\n"),
    );
    const store = openStore(join(home, "raw.sqlite"));
    store.importExport("x.txt", {
      dateOrder: "MDY",
      timeZone: "UTC",
      systemLines: 0,
      messages: [
        { tsUtc: "2026-12-07T09:00:00Z", sender: "+44 20 7946 0123", kind: "text", text: "hi" },
        { tsUtc: "2026-12-07T09:01:00Z", sender: "Al", kind: "text", text: "hi" },
      ],
    });
    store.close();
    write(
      join(home, "exports", "chat.txt"),
      "12/7/26, 9:02 AM - Mel Jones: well done @\u2068~Priya Shah\u2069 and @\u2068~Jo\u2069",
    );

    expect(
      privateNames({
        aliasesPath: join(home, "aliases.yaml"),
        storePath: join(home, "raw.sqlite"),
        exportsDir: join(home, "exports"),
      }),
    ).toEqual(["+44 20 7946 0123", "Mel Jones", "Priya Shah"]);
  });

  test("is empty when there is nothing in ~/.cheap-pop, and creates nothing", () => {
    const home = tempDir();

    expect(
      privateNames({
        aliasesPath: join(home, "aliases.yaml"),
        storePath: join(home, "raw.sqlite"),
        exportsDir: join(home, "exports"),
      }),
    ).toEqual([]);
    expect(filesToScan(home)).toEqual([]);
  });
});

function repo(): string {
  const root = tempDir();
  write(join(root, "data", "manifest.json"), '{"generatedAt": "2026-12-07T13:05:00Z"}');
  write(join(root, "packages", "games", "src", "wordle", "fixtures", "plain.txt"), "4/6");
  write(join(root, "apps", "ingest", "src", "export", "read.ts"), "+44 20 7946 0123");
  return root;
}

/** The message of what `run` throws, or "" if it does not throw. */
function thrownMessage(run: () => void): string {
  try {
    run();
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("the check", () => {
  test("covers data/ and fixture folders, not source files", () => {
    const root = repo();

    expect(filesToScan(root).map((path) => path.slice(root.length + 1))).toEqual([
      "data/manifest.json",
      "packages/games/src/wordle/fixtures/plain.txt",
    ]);
    expect(() => assertNoLeaks(root, [])).not.toThrow();
  });

  test("a seeded leak in a fixture stops publishing, with a masked report", () => {
    const root = repo();
    write(
      join(root, "packages", "games", "src", "wordle", "fixtures", "chat.txt"),
      "4/6\nnice one Mel Jones, call me on +44 20 7946 0123",
    );

    expect(() => assertNoLeaks(root, ["Mel Jones"])).toThrow(LeakError);
    const message = thrownMessage(() => assertNoLeaks(root, ["Mel Jones"]));
    expect(message).toContain("packages/games/src/wordle/fixtures/chat.txt:2  phone-number");
    expect(message).toContain("private-name  aaa aaaaa");
    expect(message).not.toMatch(/Mel|7946/);
  });

  test("the repo itself is clean", () => {
    const root = join(import.meta.dirname, "../../../..");

    expect(scanFiles(root, filesToScan(root), leakRules())).toEqual([]);
  });
});

describe("which files are covered", () => {
  test.each([
    ["data/game-results-2026.json", true],
    ["packages/games/src/geosports/fixtures/plain.txt", true],
    ["packages/games/src/geosports/__snapshots__/parse.test.ts.snap", true],
    ["apps/web/src/lib/data/sample-data/manifest.json", true],
    ["apps/ingest/src/fixtures/exports/ios-uk.txt", true],
    ["data/.gitkeep", false],
    ["packages/games/src/geosports/parse.test.ts", false],
    ["docs/research/07-game-catalog.md", false],
    ["fixtures/plain.txt", false],
  ])("%s: %s", (path, expected) => {
    expect(isScanned(path)).toBe(expected);
  });
});

function gitRepo(): string {
  const root = tempDir();
  execFileSync("git", ["init", "-q"], { cwd: root });
  return root;
}

describe("scanStaged", () => {
  const fixture = join("packages", "games", "src", "wordle", "fixtures", "chat.txt");

  test("scans the staged version, so a leak fixed only on disk is still caught", () => {
    const root = gitRepo();
    write(join(root, fixture), "4/6\n+44 20 7946 0123");
    execFileSync("git", ["add", "."], { cwd: root });
    write(join(root, fixture), "4/6");

    expect(scanStaged(root, PATTERN_RULES)).toEqual([
      {
        file: "packages/games/src/wordle/fixtures/chat.txt",
        line: 2,
        rule: "phone-number",
        masked: "+99 99 9999 9999",
      },
    ]);
    expect(scanFiles(root, filesToScan(root), PATTERN_RULES)).toEqual([]);
  });

  test("ignores a leak on disk that is not staged", () => {
    const root = gitRepo();
    write(join(root, fixture), "4/6\n+44 20 7946 0123");

    expect(scanStaged(root, PATTERN_RULES)).toEqual([]);
  });
});
