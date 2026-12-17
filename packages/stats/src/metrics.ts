/**
 * Core metrics per player. They count whatever results they are given, so one game's
 * metrics, or one week's, come from filtering the results first.
 */
import type { PlayerId, Result } from "@cheap-pop/core";
import { headToHead } from "./head-to-head";
import { latestDate } from "./periods";
import { streaks } from "./streaks";

/** One player's core metrics. */
export interface PlayerMetrics {
  player: PlayerId;
  /** Results: one per puzzle played. */
  played: number;
  /** Puzzle dates with at least one result. */
  activeDays: number;
  /** Share of results that were solved, 0 to 1. */
  solveRate: number;
  /** Every result's points added up: the volume stat, as points scored over a season. */
  totalPoints: number;
  /** Mean points, 0 to 100: a Puzzler Rating component, not a leaderboard (ADR-004). */
  averagePoints: number;
  /** Head-to-head: a win for every friend beaten on the same puzzle, half for a tie. */
  headToHeadWins: number;
  /** Consecutive puzzle dates played up to the latest date, or the day before. */
  currentStreak: number;
  longestStreak: number;
}

/** Mean points of some results, 0 to 100; 0 for none. */
export const averagePoints = (results: readonly Pick<Result, "points">[]): number =>
  results.length === 0
    ? 0
    : results.reduce((sum, result) => sum + result.points, 0) / results.length;

type Counted = Pick<Result, "game" | "puzzle" | "player" | "points" | "date" | "solved">;

/**
 * Each player's metrics, in the order players first appear in the results.
 *
 * @param latest - The newest date in the data, which current streaks are measured to.
 *   Defaults to the newest date in `results`; pass the data's own when `results` is
 *   filtered, so one game's streaks still end where the data ends.
 */
export function coreMetrics(
  results: readonly Counted[],
  latest = latestDate(results),
): PlayerMetrics[] {
  const wins = new Map<PlayerId, number>();
  for (const record of headToHead(results)) {
    wins.set(record.player, (wins.get(record.player) ?? 0) + record.wins + record.ties / 2);
  }

  return [...Map.groupBy(results, (result) => result.player)].map(([player, own]) => {
    const { current, longest } = streaks(
      own.map((result) => result.date),
      latest,
    );
    const totalPoints = own.reduce((sum, result) => sum + result.points, 0);
    return {
      player,
      played: own.length,
      activeDays: new Set(own.map((result) => result.date)).size,
      solveRate: own.filter((result) => result.solved).length / own.length,
      totalPoints,
      averagePoints: averagePoints(own),
      headToHeadWins: wins.get(player) ?? 0,
      currentStreak: current,
      longestStreak: longest,
    };
  });
}
