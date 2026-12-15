import { describe, expect, test } from "vitest";
import { coreMetrics } from "./metrics";

const result = (
  player: string,
  date: string,
  points: number,
  { game = "geosports", solved = true } = {},
) => ({ game, puzzle: date, player, date, points, solved });

describe("coreMetrics", () => {
  const results = [
    result("p_a", "2026-12-07", 80),
    result("p_a", "2026-12-07", 60, { game: "maptap" }),
    result("p_a", "2026-12-08", 40, { solved: false }),
    result("p_b", "2026-12-07", 70),
    result("p_b", "2026-12-08", 40, { solved: false }),
  ];
  const [a, b] = coreMetrics(results);

  test("games played counts results, active days counts dates", () => {
    expect(a).toMatchObject({ player: "p_a", played: 3, activeDays: 2 });
    expect(b).toMatchObject({ player: "p_b", played: 2, activeDays: 2 });
  });

  test("solve rate is solved over played", () => {
    expect(a?.solveRate).toBeCloseTo(2 / 3);
    expect(b?.solveRate).toBe(0.5);
  });

  test("total points adds up every result; average points is its mean", () => {
    expect(a?.totalPoints).toBe(180);
    expect(b?.totalPoints).toBe(110);
    expect(a?.averagePoints).toBe(60);
    expect(b?.averagePoints).toBe(55);
  });

  test("head-to-head wins count a win per friend beaten and half a tie", () => {
    // Dec 7 GeoSports: a beat b. Dec 8: a tie. MapTap: nobody to beat.
    expect(a?.headToHeadWins).toBe(1.5);
    expect(b?.headToHeadWins).toBe(0.5);
  });

  test("streaks run to the latest date in the data", () => {
    expect(a).toMatchObject({ currentStreak: 2, longestStreak: 2 });
    // One game's results, measured to the data's latest date rather than the game's.
    const [maptap] = coreMetrics(
      results.filter((r) => r.game === "maptap"),
      "2026-12-09",
    );
    expect(maptap).toMatchObject({ currentStreak: 0, longestStreak: 1 });
  });

  test("no results, no players", () => {
    expect(coreMetrics([])).toEqual([]);
  });
});
