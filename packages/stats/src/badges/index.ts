/**
 * Every badge: the generic ones here, then each game's own.
 *
 * A generic badge is one file in this folder; a game's live in its folder and reach
 * here through `GameDef.badges`, so games never import stats.
 */
import type { Badge } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { onFire } from "./on-fire";

export const badges: readonly Badge[] = [onFire, ...games.flatMap((game) => game.badges ?? [])];

export { earnAwards } from "./engine";
export type { EarnedAward } from "./engine";
export { ON_FIRE_TIERS } from "./on-fire";
