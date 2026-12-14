/**
 * Core metrics per player. They count whatever results they are given, so one game's
 * metrics, or one week's, come from filtering the results first.
 */
import type { PlayerId, Result } from "@cheap-pop/core";
import { headToHead } from "./head-to-head";

/** One player's core metrics. */
export interface PlayerMetrics {
  player: PlayerId;
  /** Results: one per puzzle played. */
  played: number;
  /** Puzzle dates with at least one result. */
  activeDays: number;
  /** Share of results that were solved, 0 to 1. */
  solveRate: number;
  /** Mean points, 0 to 100. */
  averagePoints: number;
  /** Head-to-head: a win for every friend beaten on the same puzzle, half for a tie. */
  headToHeadWins: number;
}

type Counted = Pick<Result, "game" | "puzzle" | "player" | "points" | "date" | "solved">;

/** Each player's metrics, in the order players first appear in the results. */
export function coreMetrics(results: readonly Counted[]): PlayerMetrics[] {
  const wins = new Map<PlayerId, number>();
  for (const record of headToHead(results)) {
    wins.set(record.player, (wins.get(record.player) ?? 0) + record.wins + record.ties / 2);
  }

  return [...Map.groupBy(results, (result) => result.player)].map(([player, own]) => ({
    player,
    played: own.length,
    activeDays: new Set(own.map((result) => result.date)).size,
    solveRate: own.filter((result) => result.solved).length / own.length,
    averagePoints: own.reduce((sum, result) => sum + result.points, 0) / own.length,
    headToHeadWins: wins.get(player) ?? 0,
  }));
}
