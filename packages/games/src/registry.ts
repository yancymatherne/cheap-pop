/**
 * Every game, as an explicit list.
 *
 * To add a game, import its folder's default export and add it to `games`. To remove
 * one, delete its folder and its line here. A test fails if a game folder is missing
 * from the list, or if the list and the folders disagree.
 */
import type { GameId } from "@cheap-pop/core";
import type { GameDef } from "./define";

/** All registered games. Order is the order they are tried when parsing a message. */
export const games: readonly GameDef[] = [];

/** The game with this ID, or `undefined` when there is none. */
export function getGame(id: GameId): GameDef | undefined {
  return games.find((game) => game.id === id);
}
