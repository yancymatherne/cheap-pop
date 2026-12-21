/**
 * Every badge: the generic ones here, then each game's own.
 *
 * This folder holds only badges: one file each, plus this list. A game's badges live in its
 * folder and reach here through `GameDef.badges`, so games never import stats. The engine
 * that turns badges into awards is `../awards.ts`.
 */
import type { Badge } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { fanFavorite } from "./fan-favorite";
import { grudgeMatch } from "./grudge-match";
import { handicapMatch } from "./handicap-match";
import { streetFight } from "./street-fight";
import { tagTeam } from "./tag-team";
import { tripleThreat } from "./triple-threat";
import { ohYeah } from "./oh-yeah";
import { tenCount } from "./ten-count";
import { shootingStarPress } from "./shooting-star-press";
import { offTheTopRope } from "./off-the-top-rope";
import { tapOut } from "./tap-out";
import { botch } from "./botch";
import { cageMatch } from "./cage-match";
import { championAdvantage } from "./champion-advantage";
import { catering } from "./catering";
import { comebackTour } from "./comeback-tour";
import { creamOfTheCrop } from "./cream-of-the-crop";
import { cuttingAPromo } from "./cutting-a-promo";
import { enhancementTalent } from "./enhancement-talent";
import { fallsCountAnywhere } from "./falls-count-anywhere";
import { heelTurn } from "./heel-turn";
import { ironMan } from "./iron-man";
import { jobber } from "./jobber";
import { kickOut } from "./kick-out";
import { ladderMatch } from "./ladder-match";
import { lastOneStanding } from "./last-one-standing";
import { mainEventer } from "./main-eventer";
import { monsterHeel } from "./monster-heel";
import { midCarder } from "./mid-carder";
import { onFire } from "./on-fire";
import { ringTheBell } from "./ring-the-bell";
import { oneFall } from "./one-fall";
import { runIn } from "./run-in";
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
  kickOut,
  botch,
  ironMan,
  runIn,
  fallsCountAnywhere,
  catering,
  heelTurn,
  cuttingAPromo,
  oneFall,
  cageMatch,
  championAdvantage,
  monsterHeel,
  streetFight,
  tagTeam,
  handicapMatch,
  grudgeMatch,
  fanFavorite,
  tripleThreat,
  ohYeah,
  tenCount,
  shootingStarPress,
  offTheTopRope,
  tapOut,
  creamOfTheCrop,
  ringTheBell,
  ...games.flatMap((game) => game.badges ?? []),
];

export { ON_FIRE_TIERS } from "./on-fire";
