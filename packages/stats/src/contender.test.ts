import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import type { PuzzleDay } from "./belt";
import { contenderHistory, placeShareTotals } from "./contender";

/** One day from rows of [player, puzzle, points]. */
const puzzleDay = (rows: [string, string, number][]): PuzzleDay => {
  const day: PuzzleDay = new Map();
  for (const [player, puzzle, points] of rows) {
    day.set(player, (day.get(player) ?? new Map<string, number>()).set(puzzle, points));
  }
  return day;
};
const shares = (rows: [string, string, number][]) =>
  Object.fromEntries([...placeShareTotals(puzzleDay(rows))].map(([p, s]) => [p, +s.toFixed(3)]));

describe("place share totals", () => {
  test("four players on a puzzle: 1, 0.75, 0.5 and 0.25; last place still scores", () => {
    expect(
      shares([
        ["ann", "a", 90],
        ["ben", "a", 70],
        ["cat", "a", 50],
        ["dan", "a", 10],
      ]),
    ).toEqual({
      ann: 1,
      ben: 0.75,
      cat: 0.5,
      dan: 0.25,
    });
  });

  test("tied players share the average of the places they cover", () => {
    expect(
      shares([
        ["ann", "a", 80],
        ["ben", "a", 80],
        ["cat", "a", 10],
      ]),
    ).toEqual({
      ann: 0.833,
      ben: 0.833,
      cat: 0.333,
    });
  });

  test("a puzzle nobody else did is left out, and shares add up over puzzles", () => {
    expect(
      shares([
        ["ann", "a", 90],
        ["ben", "a", 70],
        ["ann", "b", 50],
        ["ben", "c", 100],
      ]),
    ).toEqual({
      ann: 1,
      ben: 0.5,
    });
  });
});

describe("contender history", () => {
  const games = ["a", "b", "c"];
  const day = (date: string, scores: Record<string, number[]>): Result[] =>
    Object.entries(scores).flatMap(([player, points]) =>
      points.map((value, g) => ({
        date,
        game: games[g]!,
        puzzle: date,
        player,
        raw: "",
        points: value,
        solved: true,
        perfect: false,
      })),
    );

  test("the best non-champion each full day; the newest day is left out", () => {
    const results = [
      // Ann takes the belt; Cat beats Ben on two of three, so Cat is the contender.
      ...day("2026-03-01", { ann: [90, 90, 90], ben: [50, 60, 10], cat: [60, 50, 20] }),
      // A tie between Ben and Cat names nobody.
      ...day("2026-03-02", { ann: [90, 90, 90], ben: [60, 50, 30], cat: [50, 60, 30] }),
      // The newest day may still be coming in.
      ...day("2026-03-03", { ann: [90, 90, 90], ben: [80, 80, 80], cat: [10, 10, 10] }),
    ];
    expect(contenderHistory(results)).toEqual([{ date: "2026-03-01", player: "cat" }]);
  });

  test("the champion at the end of the day is never the contender", () => {
    // Ben takes the belt from Ann on the second day, so Ann is the contender that day.
    const results = [
      ...day("2026-03-01", { ann: [90, 90, 90], ben: [10, 10, 10] }),
      ...day("2026-03-02", { ann: [10, 10, 10], ben: [90, 90, 90] }),
      ...day("2026-03-03", { ann: [10, 10, 10] }),
    ];
    expect(contenderHistory(results)).toEqual([
      { date: "2026-03-01", player: "ben" },
      { date: "2026-03-02", player: "ann" },
    ]);
  });
});
