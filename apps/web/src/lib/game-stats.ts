import type { Result } from "@cheap-pop/core";
import { scaleAverage, type Scale } from "./leaderboard";

/** A puzzle at least two players did, with the group's average on it. */
export interface GroupDay {
  puzzle: string;
  date: string;
  average: number;
  fails: number;
}

/**
 * The puzzles the group did worst and best on, by their average on the game's own scale,
 * among those at least two players did. None when no puzzle had two players, and no easiest
 * when only one did: the same puzzle would be both.
 */
export function groupDays(
  results: readonly Result[],
  scale: Scale,
): { hardest: GroupDay; easiest?: GroupDay } | undefined {
  const sign = scale.better === "higher" ? 1 : -1;
  let hardest: GroupDay | undefined;
  let easiest: GroupDay | undefined;
  for (const [puzzle, own] of Map.groupBy(results, (result) => result.puzzle)) {
    const [first, second] = own;
    const average = scaleAverage(own, scale);
    if (!first || !second || average === undefined) continue;
    const day = {
      puzzle,
      date: first.date,
      average,
      fails: own.filter((result) => !result.solved).length,
    };
    if (hardest === undefined || sign * average < sign * hardest.average) hardest = day;
    if (easiest === undefined || sign * average > sign * easiest.average) easiest = day;
  }
  if (!hardest || !easiest) return undefined;
  return easiest.puzzle === hardest.puzzle ? { hardest } : { hardest, easiest };
}
