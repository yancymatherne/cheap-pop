import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { MEASURES, perDay, perWeekday } from "./activity";

const result = (date: string, points: number): Result => ({
  date,
  game: "wordle",
  puzzle: date,
  player: "p_dave001",
  raw: "",
  points,
  solved: points > 0,
  perfect: points === 100,
});
const measure = (id: string) => MEASURES.find((option) => option.id === id)!;

// 2026-12-07 and 2026-12-14 are Mondays, 2026-12-08 a Tuesday.
const results = [
  result("2026-12-07", 90),
  result("2026-12-07", 70),
  result("2026-12-08", 40),
  result("2026-12-14", 100),
];

describe("perDay", () => {
  test("counts each date's results", () => {
    expect(perDay(results, measure("results"))).toEqual(
      new Map([
        ["2026-12-07", 2],
        ["2026-12-08", 1],
        ["2026-12-14", 1],
      ]),
    );
  });

  test("averages each date's points", () => {
    expect(perDay(results, measure("points")).get("2026-12-07")).toBe(80);
  });
});

describe("perWeekday", () => {
  test("averages results over the weekday's days with results, Monday first", () => {
    expect(perWeekday(results, measure("results"))).toEqual([
      1.5,
      1,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
  });

  test("rates a weekday from all its results, not from an average of its days", () => {
    const [monday] = perWeekday(results, measure("rating"));
    const days = [...perDay(results, measure("rating"))].filter(([date]) => date !== "2026-12-08");
    const averageOfDays = (days[0]![1] + days[1]![1]) / 2;
    expect(monday).toBeGreaterThan(0);
    expect(monday).not.toBeCloseTo(averageOfDays);
  });
});
