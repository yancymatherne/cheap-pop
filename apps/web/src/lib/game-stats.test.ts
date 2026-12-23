import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { groupDays } from "./game-stats";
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

describe("groupDays", () => {
  test("finds the worst and best group averages among puzzles at least two played", () => {
    const results = [
      result(2, 90, "1"),
      result(3, 75, "1", "p_mel0001"),
      result(5, 35, "2"),
      result(undefined, 0, "2", "p_mel0001"),
      result(6, 20, "3"),
    ];
    expect(groupDays(results, LOWER)).toEqual({
      hardest: { puzzle: "2", date: "2026-12-08", average: 5, fails: 1 },
      easiest: { puzzle: "1", date: "2026-12-08", average: 2.5, fails: 0 },
    });
  });

  test("finds no easiest when only one puzzle had two players", () => {
    const results = [result(2, 90, "1"), result(3, 75, "1", "p_mel0001"), result(6, 20, "2")];
    expect(groupDays(results, LOWER)).toEqual({
      hardest: { puzzle: "1", date: "2026-12-08", average: 2.5, fails: 0 },
    });
  });

  test("finds none when no puzzle had two players", () => {
    expect(groupDays([result(2, 90, "1"), result(3, 75, "2")], LOWER)).toBeUndefined();
  });
});
