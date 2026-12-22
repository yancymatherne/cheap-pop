/**
 * Every badge: the generic ones here, then each game's own.
 *
 * This folder holds only badges: one file each, plus this list. A game's badges live in its
 * folder and reach here through `GameDef.badges`, so games never import stats. The engine
 * that turns badges into awards is `../awards.ts`.
 */
import type { Badge, GameId } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { openChallenge } from "./open-challenge";
import { grudgeMatch } from "./grudge-match";
import { handicapMatch } from "./handicap-match";
import { tagTeam } from "./tag-team";
import { gauntlet } from "./gauntlet";
import { fiveStarMatch } from "./five-star-match";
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
import { countOut } from "./count-out";
import { smallPackage } from "./small-package";
import { ironMan } from "./iron-man";
import { jobber } from "./jobber";
import { kickOut } from "./kick-out";
import { ladderMatch } from "./ladder-match";
import { lastOneStanding } from "./last-one-standing";
import { mainEventer } from "./main-eventer";
import { monsterHeel } from "./monster-heel";
import { topContender } from "./top-contender";
import { workhorse } from "./workhorse";
import { ringTheBell } from "./ring-the-bell";
import { oneFall } from "./one-fall";
import { runIn } from "./run-in";
import { squashMatch } from "./squash-match";
import { surpriseReturn } from "./surprise-return";
import { undisputed } from "./undisputed";
import { perfectIn } from "./perfect";

/**
 * Each game's badges, by its ID: its Perfect badge, so a new game has one from its first day,
 * then its own.
 */
export const badgesByGame: ReadonlyMap<GameId, readonly Badge[]> = new Map(
  games.map((game) => [game.id, [perfectIn(game), ...(game.badges ?? [])]]),
);

/** Badges about one game, game by game. */
export const gameBadges: readonly Badge[] = [...badgesByGame.values()].flat();

/** Badges earned in any game: the wrestling badges. */
export const wrestlingBadges: readonly Badge[] = [
  workhorse,
  mainEventer,
  undisputed,
  topContender,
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
  tagTeam,
  handicapMatch,
  grudgeMatch,
  openChallenge,
  gauntlet,
  fiveStarMatch,
  tenCount,
  shootingStarPress,
  offTheTopRope,
  tapOut,
  creamOfTheCrop,
  ringTheBell,
  countOut,
  smallPackage,
];

/** Every badge, wrestling then game. */
export const allBadges: readonly Badge[] = [...wrestlingBadges, ...gameBadges];

export { WORKHORSE_TIERS } from "./workhorse";
