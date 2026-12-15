/**
 * Points and the botch rule, as ADR-004 decided.
 *
 * Points say how well a result did at its game: the score out of the best possible, from
 * 0 to 100, with no curve. If the group is bad at a game, its points are low.
 */
import type { Result } from "@cheap-pop/core";

/** A result under this many points is a botch, as is any fail, in every game. */
export const BOTCH_UNDER = 40;

/**
 * Whether a scored result is a botch: a fail, or under 40 points, the same in every game
 * (ADR-004). Worked out from a result's points wherever it is needed, never stored. Pulls the
 * Puzzler Rating down.
 */
export const isBotch = (result: Pick<Result, "solved" | "points">): boolean =>
  !result.solved || result.points < BOTCH_UNDER;

/** `value` out of `best`, as points from 0 to 100. */
export const outOf = (value: number, best: number): number =>
  Math.min(100, Math.max(0, (100 * value) / best));
