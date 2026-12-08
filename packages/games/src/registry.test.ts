import { readdirSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { games, getGame } from "./registry";

/** Every game folder: each directory in src/ except shared ones, which start with "_". */
const folders = readdirSync(import.meta.dirname, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
  .map((entry) => entry.name)
  .toSorted();

describe("the registry", () => {
  test("lists every game folder, and nothing else", () => {
    expect(games.map((game) => game.id).toSorted()).toEqual(folders);
  });

  test("has no game twice", () => {
    const ids = games.map((game) => game.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(folders)("%s: the folder's default export is the registered game", async (folder) => {
    const module: unknown = await import(`./${folder}/index.ts`);

    expect(module).toHaveProperty("default.id", folder);
    expect(module).toHaveProperty("default", getGame(folder));
  });

  test("getGame returns undefined for an unknown game", () => {
    expect(getGame("no-such-game")).toBeUndefined();
  });
});
