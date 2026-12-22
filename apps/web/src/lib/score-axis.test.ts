import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import type { Scale } from "./leaderboard";
import { scoreAxis, type ScoreAxis } from "./score-axis";

const result = (score: number | undefined, points: number, solved = true): Result => ({
  date: "2026-12-08",
  game: "test",
  puzzle: "1",
  player: "p_dave001",
  raw: `${score}`,
  points,
  solved,
  perfect: false,
  ...(score !== undefined && { attempts: score }),
});
const higher = (max?: number): Scale => ({
  of: (r) => r.attempts,
  better: "higher",
  ...(max !== undefined && { max }),
});
const LOWER: Scale = { of: (r) => r.attempts, better: "lower" };
const outOf = (max: number) => (score: number) => result(score, (score / max) * 100);
const values = (axis: ScoreAxis | undefined) => axis?.ticks.map((tick) => tick.value);
const points = (axis: ScoreAxis | undefined) => axis?.ticks.map((tick) => tick.points);

describe("scoreAxis", () => {
  test("a best possible over 10 ticks every 20 points, from the round tick under the lowest", () => {
    const axis = scoreAxis([505, 988].map(outOf(1000)), higher(1000));
    expect(values(axis)).toEqual([1000, 800, 600, 400]);
    expect(points(axis)).toEqual(["100", "80", "60", "40"]);
    expect(axis?.fail).toBeUndefined();
  });

  test("Tightrope's 2,700 ticks every 540, and points follow the score down to 0", () => {
    const axis = scoreAxis([0, 2440].map(outOf(2700)), higher(2700));
    expect(values(axis)).toEqual([2700, 2160, 1620, 1080, 540, 0]);
    expect(points(axis)).toEqual(["100", "80", "60", "40", "20", "0"]);
  });

  test("a score out of 10 ticks on every second whole number", () => {
    expect(values(scoreAxis([0, 7].map(outOf(10)), higher(10)))).toEqual([10, 8, 6, 4, 2, 0]);
  });

  test("an odd best possible stepping by 2 stops at 0, not below it", () => {
    const axis = scoreAxis([0, 7].map(outOf(7)), higher(7));
    expect(values(axis)).toEqual([7, 5, 3, 1, 0]);
    expect(points(axis)).toEqual(["100", "71", "43", "14", "0"]);
  });

  test("one score seen still makes an axis of two ticks", () => {
    expect(values(scoreAxis([8, 8].map(outOf(8)), higher(8)))).toEqual([8, 7]);
  });

  test("lower is better: the best seen at the top; uneven points are read off the results", () => {
    const results = [
      result(0, 100),
      result(1, 80),
      result(2, 67),
      result(3, 57),
      result(4, 20, false),
      result(4, 33, false),
    ];
    const axis = scoreAxis(results, LOWER);
    expect(values(axis)).toEqual([0, 1, 2, 3, 4]);
    expect(points(axis)).toEqual(["100", "80", "67", "57", "20–33"]);
  });

  test("results with no score get a row a step past the worst tick", () => {
    const cost = (c: number) => result(c, ((16 - c) / 16) * 100);
    const axis = scoreAxis([cost(0), cost(15), result(undefined, 0, false)], LOWER);
    expect(values(axis)).toEqual([0, 5, 10, 15]);
    expect(points(axis)).toEqual(["100", "69", "38", "6"]);
    expect(axis?.fail).toEqual({ value: 20, points: "0" });
  });

  test("with no best possible, the best end rounds out to a tick too", () => {
    const axis = scoreAxis([61, 99].map(outOf(100)), higher());
    expect(values(axis)).toEqual([100, 90, 80, 70, 60]);
  });

  test("no axis when no result has a score", () => {
    expect(scoreAxis([result(undefined, 0, false)], LOWER)).toBeUndefined();
  });
});
