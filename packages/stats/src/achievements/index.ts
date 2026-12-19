/**
 * Every achievement: the generic ones here, then each game's own.
 *
 * A generic achievement is one file in this folder; a game's live in its folder and reach
 * here through `GameDef.achievements`, so games never import stats.
 */
import type { Achievement } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { onFire } from "./on-fire";

export const achievements: readonly Achievement[] = [
  onFire,
  ...games.flatMap((game) => game.achievements ?? []),
];

export { earnAwards } from "./engine";
export type { EarnedAward } from "./engine";
export { ON_FIRE_TIERS } from "./on-fire";
