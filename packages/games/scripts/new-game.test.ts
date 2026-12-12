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

// Tests use ids like `zz-sample` that no real game will take: the registry is a copy of the
// real one, so a real id would already be registered.
describe("newGame", () => {
  test("writes the game's files and registers it, keeping the registry sorted", async () => {
    const dir = src();

    expect((await newGame(dir, "zz-sample")).map((path) => path.slice(dir.length + 1))).toEqual([
      "zz-sample/index.ts",
      "zz-sample/parse.ts",
      "zz-sample/parse.test.ts",
      "zz-sample/fixtures/README.md",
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
    expect(imports).toContain('import zzSample from "./zz-sample";');
    expect(imports).toEqual(imports.toSorted());
    expect(list).toContain("zzSample");
    expect(list).toEqual(list.toSorted());
    expect(readFileSync(join(dir, "zz-sample", "index.ts"), "utf8")).toContain('name: "Zz Sample"');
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

  test.each(["ZzSample", "zz_sample", "zz--sample", "-sample", ""])(
    "refuses the id %j",
    async (id) => {
      const dir = src();
      const before = readFileSync(join(dir, "registry.ts"), "utf8");

      await expect(newGame(dir, id)).rejects.toThrow("is not a game id");
      expect(readFileSync(join(dir, "registry.ts"), "utf8")).toBe(before);
    },
  );

  test("refuses a game that already exists, and changes nothing", async () => {
    const dir = src();
    await newGame(dir, "zz-sample");
    const registry = readFileSync(join(dir, "registry.ts"), "utf8");

    await expect(newGame(dir, "zz-sample")).rejects.toThrow("zz-sample already exists");
    expect(readFileSync(join(dir, "registry.ts"), "utf8")).toBe(registry);
    expect(existsSync(join(dir, "zz-sample", "fixtures"))).toBe(true);
  });
});
