/**
 * Every game, as an explicit list.
 *
 * To add a game, import its folder's default export and add it to `games`. To remove
 * one, delete its folder and its line here. A test fails if a game folder is missing
 * from the list, or if the list and the folders disagree.
 */
import type { GameId } from "@cheap-pop/core";
import type { GameDef } from "./define";
import catfishing from "./catfishing";
import closestToThePin from "./closest-to-the-pin";
import connections from "./connections";
import digitParty from "./digit-party";
import geohistory from "./geohistory";
import geoscreen from "./geoscreen";
import geosports from "./geosports";
import kabloom from "./kabloom";
import krillion from "./krillion";
import maptap from "./maptap";
import minuteCryptic from "./minute-cryptic";
import moolbak from "./moolbak";
import noHuddle from "./no-huddle";
import qbDimes from "./qb-dimes";
import revealed from "./revealed";
import statSharks from "./stat-sharks";
import theLoop from "./the-loop";
import tightrope from "./tightrope";
import timeMachine from "./time-machine";
import twoMinuteDrill from "./two-minute-drill";
import wordle from "./wordle";

/** All registered games, sorted by import name (the scaffold keeps them sorted). */
export const games: readonly GameDef[] = [
  catfishing,
  closestToThePin,
  connections,
  digitParty,
  geohistory,
  geoscreen,
  geosports,
  kabloom,
  krillion,
  maptap,
  minuteCryptic,
  moolbak,
  noHuddle,
  qbDimes,
  revealed,
  statSharks,
  theLoop,
  tightrope,
  timeMachine,
  twoMinuteDrill,
  wordle,
];

/** The game with this ID, or `undefined` when there is none. */
export function getGame(id: GameId): GameDef | undefined {
  return games.find((game) => game.id === id);
}
