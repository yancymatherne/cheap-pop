import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { buckets, byPlayer, counts, hardestDay, pointsTable } from "./game-stats";
import type { Scale } from "./leaderboard";

const result = (
  score: number | undefined,
  points = 50,
  puzzle = "1",
  player = "p_dave001",
): Result => ({
  date: "2026-12-08",
  game: "test",
  puzzle,
  player,
  raw: `${score}`,
  points,
  solved: score !== undefined,
  perfect: false,
  attempts: score,
});
const LOWER: Scale = { of: (r) => r.attempts, better: "lower" };
const HIGHER: Scale = { of: (r) => r.attempts, better: "higher" };
const labels = (results: Result[], scale: Scale) =>
  buckets(results, scale).map((bucket) => bucket.label);

describe("buckets", () => {
  test("a small whole-number score gets a bar per value, gaps included, best first", () => {
    expect(labels([result(1), result(4)], LOWER)).toEqual(["1", "2", "3", "4"]);
    expect(labels([result(1), result(4)], HIGHER)).toEqual(["4", "3", "2", "1"]);
  });

  test("a score out of 10 keeps a bar per value", () => {
    expect(labels([result(0), result(10)], HIGHER)).toHaveLength(11);
  });

  test("results with no score go last as X", () => {
    expect(labels([result(0), result(1), result(undefined)], LOWER)).toEqual(["0", "1", "X"]);
  });

  test("a wide score is binned on round widths", () => {
    expect(labels([result(505), result(988)], HIGHER)).toEqual([
      "900–999",
      "800–899",
      "700–799",
      "600–699",
      "500–599",
    ]);
  });

  test("a bin holding only the top score is named by it", () => {
    expect(labels([result(61), result(100)], HIGHER)[0]).toBe("100");
  });
});

describe("counts", () => {
  test("counts each bar's results, X included", () => {
    const results = [result(1), result(1), result(3), result(undefined)];
    const tally = counts(results, LOWER, buckets(results, LOWER));
    expect(tally.map((bar) => bar.resultCount)).toEqual([2, 0, 1, 1]);
  });

  test("a half score counts in the bar below it", () => {
    const results = [result(3), result(3.5), result(4)];
    const tally = counts(results, HIGHER, buckets(results, HIGHER));
    expect(tally.map((bar) => [bar.bucket.label, bar.resultCount])).toEqual([
      ["4", 1],
      ["3", 2],
    ]);
  });
});

describe("pointsTable", () => {
  test("gives each bar's points, a range where the score does not settle them", () => {
    const results = [result(0, 100), result(2, 67), result(4, 0), result(4, 43)];
    expect(pointsTable(results, LOWER, buckets(results, LOWER))).toEqual([
      { label: "0", points: "100" },
      { label: "1", points: "–" },
      { label: "2", points: "67" },
      { label: "3", points: "–" },
      { label: "4", points: "0–43" },
    ]);
  });

  test("a bar holding a half score gives the range of both", () => {
    const results = [result(3, 30), result(3.5, 35)];
    expect(pointsTable(results, HIGHER, buckets(results, HIGHER))).toEqual([
      { label: "3", points: "30–35" },
    ]);
  });
});

describe("hardestDay", () => {
  test("finds the worst group average among puzzles at least two played", () => {
    const results = [
      result(2, 90, "1"),
      result(3, 75, "1", "p_mel0001"),
      result(5, 35, "2"),
      result(undefined, 0, "2", "p_mel0001"),
      result(6, 20, "3"),
    ];
    expect(hardestDay(results, LOWER)).toEqual({
      puzzle: "2",
      date: "2026-12-08",
      average: 5,
      fails: 1,
    });
  });
});

describe("byPlayer", () => {
  test("puts the most played first", () => {
    const results = [result(1), result(1, 50, "2", "p_mel0001"), result(1, 50, "3", "p_mel0001")];
    expect(byPlayer(results).map(([player, own]) => [player, own.length])).toEqual([
      ["p_mel0001", 2],
      ["p_dave001", 1],
    ]);
  });
});
