import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { formLine, formOf } from "./form";
import type { Scale } from "./leaderboard";

const SCORE: Scale = { of: (r) => r.attempts, better: "higher" };
const result = (day: number, score: number | undefined): Result => ({
  date: `2026-12-${String(day).padStart(2, "0")}`,
  game: "test",
  puzzle: `${day}`,
  player: "p_dave001",
  raw: `${score}`,
  points: 50,
  solved: score !== undefined,
  perfect: false,
  ...(score !== undefined && { attempts: score }),
});

describe("formLine", () => {
  test("starts at the 10th result, then averages the latest 10 after each", () => {
    // Days 1 to 11 scoring 1 to 11, given newest first: the order is by date.
    const results = Array.from({ length: 11 }, (_, i) => result(11 - i, 11 - i));
    expect(formLine(results, SCORE)).toEqual([
      { date: "2026-12-10", value: 5.5 },
      { date: "2026-12-11", value: 6.5 },
    ]);
    expect(formOf(results, SCORE)).toBe(6.5);
  });

  test("results with no score are skipped, so they don't count toward the 10", () => {
    const results = [
      ...Array.from({ length: 9 }, (_, i) => result(i + 1, 4)),
      result(10, undefined),
    ];
    expect(formLine(results, SCORE)).toEqual([]);
    expect(formOf(results, SCORE)).toBeUndefined();
  });
});
