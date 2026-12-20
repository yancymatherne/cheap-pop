/** Small hand-made days for badge tests: one score on each of a few games. */
import { Temporal, type Facts, type Result } from "@cheap-pop/core";

const GAMES = ["a", "b", "c"];

/** One result on one puzzle, the day's own; solved unless `extra` says otherwise. */
export const result = (
  date: string,
  player: string,
  game: string,
  points: number,
  extra: Partial<Result> = {},
): Result => ({
  date,
  game,
  puzzle: date,
  player,
  raw: `${points}`,
  points,
  solved: true,
  perfect: false,
  ...extra,
});

/** One player's results on one day: the same points on each game, three by default. */
export const day = (date: string, player: string, points: number, games = GAMES): Result[] =>
  games.map((game) => result(date, player, game, points));

/** One player's results on one day, a points score for each game in turn: g0, g1 and so on. */
export const scores = (date: string, player: string, points: number[]): Result[] =>
  points.map((one, index) => result(date, player, `g${index}`, one));

/** Facts with only these results. */
export const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

/** `days` dates in a row from `from`. */
export const dates = (from: string, days: number): string[] =>
  Array.from({ length: days }, (_, i) => Temporal.PlainDate.from(from).add({ days: i }).toString());
