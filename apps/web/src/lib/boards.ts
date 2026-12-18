import type { Result } from "@cheap-pop/core";
import { coreMetrics, puzzlerRating, ranks, type PlayerMetrics } from "@cheap-pop/stats";
import type { Direction } from "./sort";

/** One player's row on the boards: their core metrics and Puzzler Rating. */
export interface BoardRow extends PlayerMetrics {
  rating: number;
}

const whole = (value: number) => Math.round(value).toLocaleString("en-US");
const oneDecimal = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** How the Puzzler Rating reads, wherever it shows. */
export const formatRating = oneDecimal;
// Head-to-head wins are whole or end in a half: show the half only when there is one.
const halves = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** A leaderboard (research/03): what it ranks on, best first, and how it reads. */
export interface Category {
  id: string;
  /** The chip's name. */
  name: string;
  /** The column heading. */
  column: string;
  /** What it counts, under the chips. */
  about: string;
  of: (row: BoardRow) => number;
  format: (value: number) => string;
  /**
   * An average, so a period part way through compares fairly with the whole one before: its
   * change since then is shown. A total (points, games) would always look down mid-week.
   */
  average?: true;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "rating",
    name: "Puzzler Rating",
    column: "Rating",
    about:
      "Passer rating for puzzles: solves, points per result and perfects push it up, and botches (a fail or under 40 points) pull it down. 158.3 is the best.",
    of: (row) => row.rating,
    format: oneDecimal,
    average: true,
  },
  {
    id: "points",
    name: "Points",
    column: "Points",
    about: "Each result's score out of the best possible, added up.",
    of: (row) => row.totalPoints,
    format: whole,
  },
  {
    id: "wins",
    name: "Wins",
    column: "Wins",
    about: "Head-to-head: a win for every friend beaten on the same puzzle, half for a tie.",
    of: (row) => row.headToHeadWins,
    format: halves,
  },
  {
    id: "played",
    name: "Games played",
    column: "Played",
    about: "Results posted, one per puzzle.",
    of: (row) => row.played,
    format: whole,
  },
  {
    id: "days",
    name: "Days active",
    column: "Days",
    about: "Days with at least one result.",
    of: (row) => row.activeDays,
    format: whole,
  },
  {
    id: "solved",
    name: "Solve rate",
    column: "Solved",
    about: "The share of results solved.",
    of: (row) => row.solveRate,
    format: (rate) => `${Math.round(rate * 100)}%`,
    average: true,
  },
  {
    id: "streak",
    name: "Streak",
    column: "Streak",
    about:
      "Days in a row with a result, still current if it reaches the latest day or the day before.",
    of: (row) => row.currentStreak,
    format: whole,
  },
  {
    id: "longest",
    name: "Longest streak",
    column: "Longest",
    about: "The most days in a row with a result.",
    of: (row) => row.longestStreak,
    format: whole,
  },
];

/** Every player with a result among `results`. Everyone is ranked: no minimum (ADR-005). */
export function boardRows(results: readonly Result[], latest: string): BoardRow[] {
  const own = Map.groupBy(results, (result) => result.player);
  return coreMetrics(results, latest).map((row) =>
    Object.assign(row, { rating: puzzlerRating(own.get(row.player) ?? [])?.rating ?? 0 }),
  );
}

/** Each player's place on a category, best first, ties sharing a place. */
export function places(rows: readonly BoardRow[], category: Category): Map<string, number> {
  const placed = ranks(rows.map(category.of));
  return new Map(rows.map((row, index) => [row.player, placed[index] ?? 0]));
}

/**
 * Rows in order of their places, `best` first or `worst` first. Players sharing a place go
 * the most played first, whichever way the order runs.
 */
export function sortRows(
  rows: readonly BoardRow[],
  placed: ReadonlyMap<string, number>,
  direction: Direction,
): BoardRow[] {
  const order = direction === "best" ? 1 : -1;
  const place = (row: BoardRow) => placed.get(row.player) ?? 0;
  return rows.toSorted((a, b) => order * (place(a) - place(b)) || b.played - a.played);
}

/** Which way a value moved and by how much, as it reads; `undefined` when it reads as no move. */
export function moved(
  delta: number,
  format: (value: number) => string,
): { up: boolean; by: string } | undefined {
  const by = format(Math.abs(delta));
  return by === format(0) ? undefined : { up: delta > 0, by };
}

/**
 * How far a player's value on an averaged category moved since the period before, as it reads:
 * `undefined` for a total, for someone who did not play then, or when it reads the same.
 */
export function change(category: Category, row: BoardRow, before: BoardRow | undefined) {
  if (!category.average || !before) return undefined;
  return moved(category.of(row) - category.of(before), category.format);
}
