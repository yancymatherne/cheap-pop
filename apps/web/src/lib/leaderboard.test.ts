import type { Player, Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import {
  COLUMN,
  POINTS,
  leaderboard,
  scaleAverage,
  sortStandings,
  type Column,
  type Scale,
} from "./leaderboard";

const player = (id: string, extra: Partial<Player> = {}): Player => ({
  id,
  name: id.toUpperCase(),
  slugs: [id],
  initials: id.slice(0, 1).toUpperCase(),
  color: "#0072b2",
  ...extra,
});
const result = (who: string, day: number, points: number): Result => ({
  date: `2026-12-0${day}`,
  game: "geosports",
  puzzle: `2026-12-0${day}`,
  player: who,
  raw: `${points * 10} / 1,000`,
  points,
  solved: true,
  perfect: false,
});

// A result with a guess count, or a fail with none.
const withGuesses = (who: string, day: number, attempts?: number): Result => ({
  ...result(who, day, 50),
  ...(attempts === undefined ? { solved: false } : { attempts }),
});

describe("leaderboard", () => {
  test("ranks by average points, best first", () => {
    const table = leaderboard(
      [result("a", 1, 60), result("a", 2, 80), result("b", 1, 90), result("c", 1, 50)],
      [player("a"), player("b"), player("c")],
    );

    expect(table.map((row) => [row.player.id, row.played, row.average])).toEqual([
      ["b", 1, 90],
      ["a", 2, 70],
      ["c", 1, 50],
    ]);
  });

  test("keeps each player's best result", () => {
    const [row] = leaderboard(
      [result("a", 1, 60), result("a", 2, 80), result("a", 3, 70)],
      [player("a")],
    );

    expect(row?.best.raw).toBe("800 / 1,000");
  });

  test("gives each player's form once they have 10 results: the average of their last 10", () => {
    // 11 results, 10 points then ten of 60: the first drops out of the last 10.
    const eleven = Array.from({ length: 11 }, (_, i) => ({
      ...result("a", 1, i === 0 ? 10 : 60),
      date: `2026-11-${String(i + 10)}`,
    }));
    const table = leaderboard([...eleven, result("b", 1, 90)], [player("a"), player("b")]);

    expect(table.map((row) => [row.player.id, row.form])).toEqual([
      ["b", undefined],
      ["a", 60],
    ]);
  });

  test("tied averages share a place, listed by who played more, then by name", () => {
    const table = leaderboard(
      [
        result("b", 1, 70),
        result("c", 1, 70),
        result("a", 1, 70),
        result("a", 2, 70),
        result("d", 1, 60),
      ],
      [player("a"), player("b"), player("c"), player("d")],
    );

    expect(table.map((row) => [row.player.id, row.place])).toEqual([
      ["a", 1],
      ["b", 1],
      ["c", 1],
      ["d", 4],
    ]);
  });

  test("players without results are not listed, and unknown players are skipped", () => {
    const table = leaderboard(
      [result("ghost", 1, 99), result("a", 1, 10)],
      [player("a"), player("b")],
    );

    expect(table.map((row) => row.player.id)).toEqual(["a"]);
  });

  test("nothing in, nothing out", () => {
    expect(leaderboard([], [player("a")])).toEqual([]);
  });

  test("ranks on a game's own scale, lower is better, skipping results without a value", () => {
    // A fail has no guess count: it counts as played but not in the average.
    const guesses: Scale = { of: (r) => r.attempts, better: "lower" };
    const table = leaderboard(
      [
        withGuesses("a", 1, 4),
        withGuesses("a", 2, 3),
        withGuesses("b", 1, 5),
        withGuesses("b", 2),
        withGuesses("c", 1),
      ],
      [player("a"), player("b"), player("c")],
      guesses,
    );

    expect(table.map((row) => [row.player.id, row.played, row.average, row.best.attempts])).toEqual(
      [
        ["a", 2, 3.5, 3],
        ["b", 2, 5, 5],
        ["c", 1, undefined, undefined],
      ],
    );
  });
});

const column = (id: Column["id"]) => COLUMN[id];

// Each row as its place and player: "1b".
const order = (sorted: { player: Player; place: number }[]) =>
  sorted.map((row) => `${row.place}${row.player.id}`);

describe("sortStandings", () => {
  // A averages 60 over two, B 80 over one; A's best is 70, B's 80.
  const standings = leaderboard(
    [result("a", 1, 50), result("a", 2, 70), result("b", 1, 80)],
    [player("a"), player("b")],
  );

  test("places on the column sorted, best first", () => {
    expect(order(sortStandings(standings, column("average"), "best", POINTS))).toEqual([
      "1b",
      "2a",
    ]);
    expect(order(sortStandings(standings, column("played"), "best", POINTS))).toEqual(["1a", "2b"]);
    expect(order(sortStandings(standings, column("best"), "best", POINTS))).toEqual(["1b", "2a"]);
  });

  test("turns the order around, keeping the places", () => {
    expect(order(sortStandings(standings, column("played"), "worst", POINTS))).toEqual([
      "2b",
      "1a",
    ]);
  });

  test("on a lower-is-better scale, the lowest best comes first", () => {
    const guesses: Scale = { of: (one) => one.attempts, better: "lower" };
    const rows = leaderboard(
      [withGuesses("a", 1, 3), withGuesses("b", 1, 5)],
      [player("a"), player("b")],
      guesses,
    );
    expect(order(sortStandings(rows, column("best"), "best", guesses))).toEqual(["1a", "2b"]);
  });
});

describe("scaleAverage", () => {
  const mistakes: Scale = {
    of: (one) => (one.points === 0 ? undefined : 100 - one.points),
    better: "lower",
  };

  test("averages the results with a value, leaving the rest out", () => {
    expect(
      scaleAverage([result("a", 1, 90), result("a", 2, 70), result("a", 3, 0)], mistakes),
    ).toBe(20);
  });

  test("is undefined when no result has a value", () => {
    expect(scaleAverage([result("a", 1, 0)], mistakes)).toBeUndefined();
    expect(scaleAverage([], POINTS)).toBeUndefined();
  });
});
