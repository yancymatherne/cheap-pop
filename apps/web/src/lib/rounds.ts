import type { Result } from "@cheap-pop/core";
import type { RoundsView } from "@cheap-pop/games";

/**
 * The average of the game's round measure at each round position, first round first:
 * undefined where no result's round there counts.
 */
export function roundAverages(
  results: readonly Result[],
  view: RoundsView,
): (number | undefined)[] {
  const longest = Math.max(0, ...results.map((result) => result.rounds?.length ?? 0));
  return Array.from({ length: longest }, (_, index) => {
    const values = results.flatMap((result) => {
      const round = result.rounds?.[index];
      return round ? (view.of(round) ?? []) : [];
    });
    return values.length > 0
      ? values.reduce((total, value) => total + value, 0) / values.length
      : undefined;
  });
}
