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

/** The most any part scores on passer rating's own scale; 39.6 in rating points. */
const MOST_PER_PART = 2.375;

/** A part's score in rating points: passer rating's (÷ 6) × 100, which sets its scale. */
const inRatingPoints = (score: number) => (score / 6) * 100;

/** The most one part adds to the rating, at 2.375: 39.6. */
export const RATING_PART_MAX = inRatingPoints(MOST_PER_PART);

/** The best rating there is, every part at its most: 158.3. */
export const BEST_RATING = 4 * RATING_PART_MAX;

/** The rating's four parts: solves, points per result and perfects push it up, botches down. */
export type RatingPartId = "solve" | "points" | "perfect" | "botch";

/** One part of a rating: what it measured over the results, and what that adds. */
export interface RatingPart {
  /** A share of the results from 0 to 1, or for `points` the mean points per result. */
  measured: number;
  /** What it adds to the rating, from 0 to 39.6. */
  adds: number;
}

export interface PuzzlerRating {
  /** From 0 to 158.3: the sum of the parts. */
  rating: number;
  parts: Record<RatingPartId, RatingPart>;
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
  const measured: Record<RatingPartId, number> = {
    solve: share((result) => result.solved),
    points: averagePoints(results),
    perfect: share((result) => result.perfect),
    botch: share(isBotch),
  };
  // Each scaled as ADR-005 sets out, on passer rating's own 0 to 2.375.
  const scaled: Record<RatingPartId, number> = {
    solve: (measured.solve - 0.86) * 17,
    points: (measured.points - 65) * 0.068,
    perfect: measured.perfect * 7.5,
    botch: MOST_PER_PART - measured.botch * 28.5,
  };
  const part = (id: RatingPartId): RatingPart => ({
    measured: measured[id],
    adds: inRatingPoints(clamp(scaled[id])),
  });
  const parts = {
    solve: part("solve"),
    points: part("points"),
    perfect: part("perfect"),
    botch: part("botch"),
  };
  const rating = parts.solve.adds + parts.points.adds + parts.perfect.adds + parts.botch.adds;
  return { rating, parts };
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
