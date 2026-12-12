import { cpSync, existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { check, resolveConfig } from "prettier";
import { describe, expect, test } from "vitest";
import { newGame } from "./new-game";

/** A copy of the real registry in a temporary src folder. */
function src(): string {
  const dir = mkdtempSync(join(tmpdir(), "new-game-"));
  cpSync(join(import.meta.dirname, "..", "src", "registry.ts"), join(dir, "registry.ts"));
  return dir;
}

describe("newGame", () => {
  test("writes the game's files and registers it, keeping the registry sorted", async () => {
    const dir = src();

    expect((await newGame(dir, "nyt-mini")).map((path) => path.slice(dir.length + 1))).toEqual([
      "nyt-mini/index.ts",
      "nyt-mini/parse.ts",
      "nyt-mini/parse.test.ts",
      "nyt-mini/fixtures/README.md",
      "registry.ts",
    ]);
    const registry = readFileSync(join(dir, "registry.ts"), "utf8");
    // Whatever games are registered, the new one lands in sorted order in both places.
    const imports = registry.match(/^import \w+ from "\.\/[\w-]+";$/gm) ?? [];
    const list =
      registry
        .match(/games: readonly GameDef\[\] = \[([^\]]*)\];/)?.[1]
        ?.split(",")
        .map((name) => name.trim())
        .filter(Boolean) ?? [];
    expect(imports).toContain('import nytMini from "./nyt-mini";');
    expect(imports).toEqual(imports.toSorted());
    expect(list).toContain("nytMini");
    expect(list).toEqual(list.toSorted());
    expect(readFileSync(join(dir, "nyt-mini", "index.ts"), "utf8")).toContain('name: "Nyt Mini"');
  });

  test("writes files that pass the format check, however long the registry grows", async () => {
    const dir = src();
    // One after another: each adds to the registry the last one wrote.
    const ids = ["aa", "bb", "cc", "dd", "ee", "ff", "gg", "hh"];
    const written = await ids.reduce<Promise<string[]>>(
      async (done, id) => [...(await done), ...(await newGame(dir, id))],
      Promise.resolve([]),
    );
    // The repo's config, as the real files would get it: the copies sit in a temp folder.
    const config = await resolveConfig(join(import.meta.dirname, "..", "src", "registry.ts"));
    const unformatted = await Promise.all(
      [...new Set(written)].map(async (path) =>
        (await check(readFileSync(path, "utf8"), { ...config, filepath: path })) ? [] : [path],
      ),
    );

    expect(unformatted.flat()).toEqual([]);
  });

  test("gives an id that starts with a digit an import name that is valid", async () => {
    const dir = src();
    await newGame(dir, "2048");

    expect(readFileSync(join(dir, "registry.ts"), "utf8")).toContain(
      'import game2048 from "./2048";',
    );
  });

  test.each(["NytMini", "nyt_mini", "nyt--mini", "-mini", ""])("refuses the id %j", async (id) => {
    const dir = src();

    await expect(newGame(dir, id)).rejects.toThrow("is not a game id");
    expect(readFileSync(join(dir, "registry.ts"), "utf8")).not.toContain("mini");
  });

  test("refuses a game that already exists, and changes nothing", async () => {
    const dir = src();
    await newGame(dir, "nyt-mini");
    const registry = readFileSync(join(dir, "registry.ts"), "utf8");

    await expect(newGame(dir, "nyt-mini")).rejects.toThrow("nyt-mini already exists");
    expect(readFileSync(join(dir, "registry.ts"), "utf8")).toBe(registry);
    expect(existsSync(join(dir, "nyt-mini", "fixtures"))).toBe(true);
  });
});
