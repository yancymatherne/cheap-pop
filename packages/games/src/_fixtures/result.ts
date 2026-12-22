/** A result for badge tests: a solved, non-perfect one unless `extra` says otherwise. */
import type { Facts, Result } from "@cheap-pop/core";

export const result = (game: string, date: string, extra: Partial<Result> = {}): Result => ({
  date,
  game,
  puzzle: date,
  player: "p_ann",
  raw: "",
  points: 50,
  solved: true,
  perfect: false,
  ...extra,
});

/** Facts holding only `results`. */
export const factsOf = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

/** The first `n` days of December 2026, as dates. */
export const decemberDays = (n: number): string[] =>
  Array.from({ length: n }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);
