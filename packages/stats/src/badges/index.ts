/**
 * Every badge: the generic ones here, then each game's own.
 *
 * This folder holds only badges: one file each, plus this list. A game's badges live in its
 * folder and reach here through `GameDef.badges`, so games never import stats. The engine
 * that turns badges into awards is `../awards.ts`.
 */
import type { Badge } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { mainEventer } from "./main-eventer";
import { midCarder } from "./mid-carder";
import { onFire } from "./on-fire";
import { undisputed } from "./undisputed";

export const badges: readonly Badge[] = [
  onFire,
  mainEventer,
  undisputed,
  midCarder,
  ...games.flatMap((game) => game.badges ?? []),
];

export { ON_FIRE_TIERS } from "./on-fire";
