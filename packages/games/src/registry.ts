/**
 * Every game, as an explicit list.
 *
 * To add a game, import its folder's default export and add it to `games`. To remove
 * one, delete its folder and its line here. A test fails if a game folder is missing
 * from the list, or if the list and the folders disagree.
 */
import type { GameId } from "@cheap-pop/core";
import type { GameDef } from "./define";
import connections from "./connections";
import digitParty from "./digit-party";
import geohistory from "./geohistory";
import geoscreen from "./geoscreen";
import geosports from "./geosports";
import krillion from "./krillion";
import maptap from "./maptap";
import revealed from "./revealed";
import theLoop from "./the-loop";
import tightrope from "./tightrope";

/** All registered games. Order is the order they are tried when parsing a message. */
export const games: readonly GameDef[] = [
  connections,
  digitParty,
  geohistory,
  geoscreen,
  geosports,
  krillion,
  maptap,
  revealed,
  theLoop,
  tightrope,
];

/** The game with this ID, or `undefined` when there is none. */
export function getGame(id: GameId): GameDef | undefined {
  return games.find((game) => game.id === id);
}
