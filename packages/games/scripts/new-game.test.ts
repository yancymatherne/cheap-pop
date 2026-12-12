import { cpSync, existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { newGame } from "./new-game";

/** A copy of the real registry in a temporary src folder. */
function src(): string {
  const dir = mkdtempSync(join(tmpdir(), "new-game-"));
  cpSync(join(import.meta.dirname, "..", "src", "registry.ts"), join(dir, "registry.ts"));
  return dir;
}

describe("newGame", () => {
  test("writes the game's files and registers it, keeping the registry sorted", () => {
    const dir = src();

    expect(newGame(dir, "nyt-mini").map((path) => path.slice(dir.length + 1))).toEqual([
      "nyt-mini/index.ts",
      "nyt-mini/parse.ts",
      "nyt-mini/parse.test.ts",
      "nyt-mini/fixtures/README.md",
      "registry.ts",
    ]);
    const registry = readFileSync(join(dir, "registry.ts"), "utf8");
    // Whatever games are registered, the new one lands in sorted order in both places.
    const imports = registry.match(/^import \w+ from "\.\/[\w-]+";$/gm) ?? [];
    const list = registry.match(/games: readonly GameDef\[\] = \[(.*)\];/)?.[1]?.split(", ") ?? [];
    expect(imports).toContain('import nytMini from "./nyt-mini";');
    expect(imports).toEqual(imports.toSorted());
    expect(list).toContain("nytMini");
    expect(list).toEqual(list.toSorted());
    expect(readFileSync(join(dir, "nyt-mini", "index.ts"), "utf8")).toContain('name: "Nyt Mini"');
  });

  test("gives an id that starts with a digit an import name that is valid", () => {
    const dir = src();
    newGame(dir, "2048");

    expect(readFileSync(join(dir, "registry.ts"), "utf8")).toContain(
      'import game2048 from "./2048";',
    );
  });

  test.each(["NytMini", "nyt_mini", "nyt--mini", "-mini", ""])("refuses the id %j", (id) => {
    const dir = src();

    expect(() => newGame(dir, id)).toThrow("is not a game id");
    expect(readFileSync(join(dir, "registry.ts"), "utf8")).not.toContain("mini");
  });

  test("refuses a game that already exists, and changes nothing", () => {
    const dir = src();
    newGame(dir, "nyt-mini");
    const registry = readFileSync(join(dir, "registry.ts"), "utf8");

    expect(() => newGame(dir, "nyt-mini")).toThrow("nyt-mini already exists");
    expect(readFileSync(join(dir, "registry.ts"), "utf8")).toBe(registry);
    expect(existsSync(join(dir, "nyt-mini", "fixtures"))).toBe(true);
  });
});
