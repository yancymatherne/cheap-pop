/**
 * Calibrated points and the botch rule, as ADR-003 decided.
 *
 * Points = 75 + 15 × z, clamped to 0 to 100, where z is how many standard deviations a
 * score is from the group's average for the game, positive when better. So the group's
 * typical result is 75 in every game, and results from different games can be added up.
 */
import type { ResultMeta } from "@cheap-pop/core";
import type { GameDef, Share } from "./define";

/** The points of the group's typical result in every game. */
export const TYPICAL_POINTS = 75;
/** The points one standard deviation is worth. */
export const POINTS_PER_SD = 15;
/** A result under this many points is a botch, as is any fail. */
export const BOTCH_UNDER = 40;

/** A game's frozen numbers and how to read the score they describe. */
export interface Calibration<Meta extends ResultMeta = ResultMeta> {
  /** The points version. Raise it whenever the numbers below change. */
  version: number;
  /** The group's average score in the history the numbers were frozen from. */
  average: number;
  /** The standard deviation of the score in the same history. */
  standardDeviation: number;
  better: "higher" | "lower";
  /**
   * The score to compare with the average. For a fail it is the game's worst outcome,
   * where the game has one; `undefined` means no score, which is 0 points.
   */
  value: (share: Share<Meta>) => number | undefined;
}

/** A game's `points` and `botch` from its frozen numbers. */
export function calibrated<Meta extends ResultMeta = ResultMeta>(
  calibration: Calibration<Meta>,
): Pick<GameDef<Meta>, "points" | "botch"> {
  const { version, average, standardDeviation, better, value } = calibration;
  const sign = better === "higher" ? 1 : -1;
  const of = (share: Share<Meta>): number => {
    const score = value(share);
    if (score === undefined) return 0;
    const z = (sign * (score - average)) / standardDeviation;
    return Math.min(100, Math.max(0, TYPICAL_POINTS + POINTS_PER_SD * z));
  };
  return {
    points: { version, of },
    botch: (share) => !share.solved || of(share) < BOTCH_UNDER,
  };
}
