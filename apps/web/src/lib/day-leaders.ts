import type { PlayerId, Result } from "@cheap-pop/core";
import { coreMetrics } from "@cheap-pop/stats";

/** Who has won the most puzzles head-to-head on a day, and how many. */
export interface DayLeaders {
  /** Everyone tied on the most, in the order the metrics list them. */
  players: PlayerId[];
  /** Puzzles won, a tie counting ½, as the leaderboard's Wins counts them. */
  won: number;
}

/**
 * The day's leaders by puzzles won against each other, as the title matches are decided, so
 * one strong result can't lead a day someone else is winning. Undefined until two players have
 * shared a puzzle.
 *
 * @param day - The results of one puzzle date.
 */
export function dayLeaders(day: readonly Result[]): DayLeaders | undefined {
  const rows = coreMetrics(day);
  const won = Math.max(0, ...rows.map((row) => row.headToHeadWins));
  if (won === 0) return undefined;
  return {
    players: rows.filter((row) => row.headToHeadWins === won).map((row) => row.player),
    won,
  };
}
