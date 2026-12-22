import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { gameProblems } from "./_check";
import { normalizeText } from "./_text";
import { games, getGame } from "./registry";

/** A game's fixture messages, normalized as ingest normalizes them. */
function fixtureTexts(id: string): string[] {
  const dir = join(import.meta.dirname, id, "fixtures");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith(".txt"))
    .map((name) => normalizeText(readFileSync(join(dir, name), "utf8")));
}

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

  test.each(games.map((game) => [game.id, game] as const))(
    "%s: passes the published schema, and its fixtures score within range",
    (id, game) => {
      expect(gameProblems(game, fixtureTexts(id))).toEqual([]);
    },
  );

  test.each(games.map((game) => [game.id, game] as const))(
    "%s: can be failed exactly when one of its fixtures is",
    (id, game) => {
      const shares = fixtureTexts(id).flatMap((text) => game.parse(text));

      expect(shares.some((share) => !share.solved)).toBe(!game.cannotFail);
    },
  );

  test("getGame returns undefined for an unknown game", () => {
    expect(getGame("no-such-game")).toBeUndefined();
  });
});
