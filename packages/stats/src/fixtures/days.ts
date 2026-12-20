/** Small hand-made days for badge tests: one score on each of a few games. */
import { Temporal, type Facts, type Result } from "@cheap-pop/core";

const GAMES = ["a", "b", "c"];

/** One player's results on one day: the same points on each game, three by default. */
export const day = (date: string, player: string, points: number, games = GAMES): Result[] =>
  games.map((game) => ({
    date,
    game,
    puzzle: date,
    player,
    raw: `${points}`,
    points,
    solved: true,
    perfect: false,
  }));

/** Facts with only these results. */
export const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

/** `days` dates in a row from `from`. */
export const dates = (from: string, days: number): string[] =>
  Array.from({ length: days }, (_, i) => Temporal.PlainDate.from(from).add({ days: i }).toString());
