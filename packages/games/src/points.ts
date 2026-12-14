/**
 * Calibrated points and the botch rule, as ADR-003 decided.
 *
 * Points = 75 + 15 × z, clamped to 0 to 100, where z is how many standard deviations a
 * score is from the group's average for the game, positive when better. So the group's
 * typical result is 75 in every game, and results from different games can be added up.
 */
import type { ResultMeta } from "@cheap-pop/core";
import type { GameDef, ScoreRule, Share } from "./define";

/** The points of the group's typical result in every game. */
export const TYPICAL_POINTS = 75;
/** The points one standard deviation is worth. */
export const POINTS_PER_STANDARD_DEVIATION = 15;
/** A result under this many points is a botch, as is any fail. */
export const BOTCH_UNDER = 40;

/**
 * A game's frozen numbers: its score's average and standard deviation over the group's
 * history, as the game's `score` rule counts it, fails included where it gives them one.
 */
export interface Calibration {
  /** The points version. Raise it whenever the numbers below change. */
  version: number;
  average: number;
  standardDeviation: number;
}

/**
 * A game's `points` and `botch` from its frozen numbers. The score is the game's own
 * `score` rule, so a fail scores as the game's worst outcome where the rule gives it one;
 * a share with no score is 0 points.
 */
export function calibrated<Meta extends ResultMeta = ResultMeta>(
  calibration: Calibration,
  better: GameDef<Meta>["better"],
  score: ScoreRule<Meta>,
): Pick<GameDef<Meta>, "points" | "botch"> {
  const { version, average, standardDeviation } = calibration;
  const sign = better === "higher" ? 1 : -1;
  const of = (share: Share<Meta>): number => {
    const value = score.of(share);
    if (value === undefined) return 0;
    const z = (sign * (value - average)) / standardDeviation;
    return Math.min(100, Math.max(0, TYPICAL_POINTS + POINTS_PER_STANDARD_DEVIATION * z));
  };
  return {
    points: { version, of },
    botch: (share) => !share.solved || of(share) < BOTCH_UNDER,
  };
}
