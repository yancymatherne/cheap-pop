/**
 * Every badge: the generic ones here, then each game's own.
 *
 * This folder holds only badges: one file each, plus this list. A game's badges live in its
 * folder and reach here through `GameDef.badges`, so games never import stats. The engine
 * that turns badges into awards is `../awards.ts`.
 */
import type { Badge } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { comebackTour } from "./comeback-tour";
import { enhancementTalent } from "./enhancement-talent";
import { jobber } from "./jobber";
import { ladderMatch } from "./ladder-match";
import { lastOneStanding } from "./last-one-standing";
import { mainEventer } from "./main-eventer";
import { midCarder } from "./mid-carder";
import { onFire } from "./on-fire";
import { squashMatch } from "./squash-match";
import { surpriseReturn } from "./surprise-return";
import { undisputed } from "./undisputed";

export const badges: readonly Badge[] = [
  onFire,
  mainEventer,
  undisputed,
  midCarder,
  lastOneStanding,
  squashMatch,
  enhancementTalent,
  jobber,
  ladderMatch,
  surpriseReturn,
  comebackTour,
  ...games.flatMap((game) => game.badges ?? []),
];

export { ON_FIRE_TIERS } from "./on-fire";
