import type { Result } from "@cheap-pop/core";
import type { Scale } from "./leaderboard";

/** How many of a player's latest results their form averages. */
export const FORM_RESULTS = 10;

/** A player's form on one day: their average score over the results up to it. */
export interface FormPoint {
  date: string;
  value: number;
}

/**
 * A player's form after each of their scored results in one game, oldest first: the average of
 * that result and the {@link FORM_RESULTS} − 1 before it. Empty until they have that many.
 * Results with no score (a fail that has none) are skipped, not counted as a score.
 */
export function formLine(results: readonly Result[], scale: Scale): FormPoint[] {
  const scored = results
    .flatMap((result) => {
      const value = scale.of(result);
      return value === undefined ? [] : [{ date: result.date, value }];
    })
    .toSorted((a, b) => a.date.localeCompare(b.date));
  return scored.slice(FORM_RESULTS - 1).map(({ date }, index) => ({
    date,
    value:
      scored.slice(index, index + FORM_RESULTS).reduce((sum, point) => sum + point.value, 0) /
      FORM_RESULTS,
  }));
}

/** A player's form now: the last point of their form line, or `undefined` before they have one. */
export const formOf = (results: readonly Result[], scale: Scale): number | undefined =>
  formLine(results, scale).at(-1)?.value;
