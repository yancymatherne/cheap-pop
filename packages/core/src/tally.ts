import { compareText } from "./compare";
import type { PlayerId, Result } from "./facts";
import type { Award } from "./plugins";

/** The counts every tallied badge's tiers are at: the 1st, the 10th and the 50th. */
export const TALLY_TIERS: readonly number[] = [1, 10, 50];

/**
 * Awards for a tiered badge that counts results: each player's results walked in date order,
 * a tier earned on the day their count reaches one of {@link TALLY_TIERS}. Give only the
 * results that count, such as a game's perfect ones; `detail` says what a count means,
 * "10 perfects".
 *
 * Here and not in stats so a game's own badges can use it too.
 */
export function tallyAwards(
  results: readonly Result[],
  detail: (count: number) => string,
): Award[] {
  const counts = new Map<PlayerId, number>();
  return results
    .toSorted((a, b) => compareText(a.date, b.date))
    .flatMap((result) => {
      const count = (counts.get(result.player) ?? 0) + 1;
      counts.set(result.player, count);
      const tier = TALLY_TIERS.indexOf(count) + 1;
      return tier > 0
        ? [{ player: result.player, earnedOn: result.date, tier, detail: detail(count) }]
        : [];
    });
}
