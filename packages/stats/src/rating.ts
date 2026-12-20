/**
 * The Puzzler Rating, as ADR-005 decided: passer rating for puzzles. It says you are a good
 * puzzler, not that you have the most points. Solves, points per result and perfects push it
 * up; botches pull it down, as interceptions do.
 */
import { defineMetric, type Result } from "@cheap-pop/core";
import { isBotch } from "@cheap-pop/games";
import { averagePoints } from "./metrics";
import { inScope } from "./scope";

/** Raised whenever a constant below changes, so old ratings are not compared with new. */
export const RATING_VERSION = 1;

/** The most any component scores, as in passer rating. */
export const MOST_PER_PART = 2.375;

/** The best rating there is, every part at its most: 158.3. */
export const BEST_RATING = ((4 * MOST_PER_PART) / 6) * 100;

/** Each component from 0 to 2.375, about 1.0 for a typical result. */
export interface RatingComponents {
  /** (solve % − 86%) × 17. */
  solve: number;
  /** (points per result − 65) × 0.068. */
  points: number;
  /** Perfect % × 7.5. */
  perfect: number;
  /** 2.375 − botch % × 28.5: a botch is a fail or under 40 points. */
  botch: number;
}

/** What the components are worked out from: shares from 0 to 1, and mean points. */
export interface RatingInputs {
  solveRate: number;
  pointsPerResult: number;
  perfectRate: number;
  botchRate: number;
}

export interface PuzzlerRating {
  /** (sum of the components ÷ 6) × 100: from 0 to 158.3. */
  rating: number;
  components: RatingComponents;
  inputs: RatingInputs;
}

type Rated = Pick<Result, "points" | "solved" | "perfect">;

const clamp = (value: number) => Math.min(MOST_PER_PART, Math.max(0, value));

/**
 * The rating of a span's results, from their totals: never an average of daily ratings.
 * Filter the results to the span, such as one player's week, before passing them.
 *
 * @returns The rating, or `undefined` for no results.
 */
export function puzzlerRating(results: readonly Rated[]): PuzzlerRating | undefined {
  if (results.length === 0) return undefined;
  const share = (counts: (result: Rated) => boolean) =>
    results.filter(counts).length / results.length;
  const inputs: RatingInputs = {
    solveRate: share((result) => result.solved),
    pointsPerResult: averagePoints(results),
    perfectRate: share((result) => result.perfect),
    botchRate: share(isBotch),
  };

  const components: RatingComponents = {
    solve: clamp((inputs.solveRate - 0.86) * 17),
    points: clamp((inputs.pointsPerResult - 65) * 0.068),
    perfect: clamp(inputs.perfectRate * 7.5),
    botch: clamp(MOST_PER_PART - inputs.botchRate * 28.5),
  };
  const sum = components.solve + components.points + components.perfect + components.botch;
  return { rating: (sum / 6) * 100, components, inputs };
}

/**
 * The rating as a metric, for records built from metrics. A span needs 20 results to count,
 * so a week of two perfect results is not the best week ever.
 */
export const ratingMetric = defineMetric({
  id: "puzzler-rating",
  label: "Puzzler Rating",
  better: "higher",
  minGames: 20,
  compute: (facts, scope) => puzzlerRating(inScope(facts.results, scope))?.rating ?? null,
});
