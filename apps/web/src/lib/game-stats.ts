import type { Result } from "@cheap-pop/core";
import { scaleAverage, type Scale } from "./leaderboard";

/** The puzzle the group did worst on, among those at least two players did. */
export interface HardestDay {
  puzzle: string;
  date: string;
  average: number;
  fails: number;
}

export function hardestDay(results: readonly Result[], scale: Scale): HardestDay | undefined {
  const sign = scale.better === "higher" ? 1 : -1;
  let hardest: HardestDay | undefined;
  for (const [puzzle, own] of Map.groupBy(results, (result) => result.puzzle)) {
    const [first, second] = own;
    const average = scaleAverage(own, scale);
    if (!first || !second || average === undefined) continue;
    if (hardest === undefined || sign * average < sign * hardest.average) {
      const fails = own.filter((result) => !result.solved).length;
      hardest = { puzzle, date: first.date, average, fails };
    }
  }
  return hardest;
}
