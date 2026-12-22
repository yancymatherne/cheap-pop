import { describe, expect, test } from "vitest";
import { BEST_RATING, RATING_PART_MAX, puzzlerRating, type PuzzlerRating } from "./rating";

/** A part's score on passer rating's 0 to 2.375, as ADR-005's examples give it, in rating points. */
const adds = (score: number) => (score / 6) * 100;

/** Each part's `adds`, in order: solve, points, perfect, botch. */
const added = (rated: PuzzlerRating | undefined) =>
  Object.values(rated?.parts ?? {}).map((part) => part.adds);

const result = (points: number, { solved = true, perfect = false } = {}) => ({
  points,
  solved,
  perfect,
});

describe("puzzlerRating", () => {
  test("all perfect yields 158.3, every part at its most", () => {
    const rated = puzzlerRating([result(100, { perfect: true }), result(100, { perfect: true })]);

    expect(rated?.rating).toBeCloseTo(158.33, 2);
    expect(added(rated)).toEqual(Array.from({ length: 4 }, () => RATING_PART_MAX));
  });

  test("all fails yield 0", () => {
    expect(puzzlerRating([result(0, { solved: false })])?.rating).toBe(0);
  });

  test("no results have no rating", () => {
    expect(puzzlerRating([])).toBeUndefined();
  });

  test("matches ADR-005's worked example: six results in a week rate 110.8", () => {
    const week = [91.6, 91.9, 63.7, 44.3, 80.0].map((points) => result(points));
    const rated = puzzlerRating([...week, result(75.6, { perfect: true })]);

    const [solve, points, perfect, botch] = added(rated);
    expect(solve).toBe(adds(2.375));
    expect(points).toBeCloseTo(adds(0.65), 0);
    expect(perfect).toBeCloseTo(adds(1.25), 1);
    expect(botch).toBe(adds(2.375));
    expect(rated?.rating).toBeCloseTo(110.8, 1);
  });

  test("each part is what it adds to the rating, and the four add up to it", () => {
    const rated = puzzlerRating([result(90), result(30), result(100, { perfect: true })]);
    // Every result solved: that part is at its most.
    expect(rated?.parts.solve.adds).toBeCloseTo(RATING_PART_MAX);
    expect(added(rated).reduce((sum, part) => sum + part, 0)).toBeCloseTo(rated?.rating ?? -1);
  });

  test("gives what the parts were worked out from", () => {
    const rated = puzzlerRating([result(90), result(30), result(100, { perfect: true })]);
    expect(rated?.parts.solve.measured).toBe(1);
    expect(rated?.parts.points.measured).toBeCloseTo(73.3, 1);
    expect(rated?.parts.perfect.measured).toBeCloseTo(1 / 3);
    expect(rated?.parts.botch.measured).toBeCloseTo(1 / 3);
  });

  test("a botch is a fail or under 40 points, and pulls the rating down", () => {
    const clean = puzzlerRating([result(40), ...Array.from({ length: 19 }, () => result(80))]);
    const botched = puzzlerRating([result(39.9), ...Array.from({ length: 19 }, () => result(80))]);

    expect(clean?.parts.botch.adds).toBe(adds(2.375));
    // One botch in 20 is 5%: 2.375 − 0.05 × 28.5.
    expect(botched?.parts.botch.adds).toBeCloseTo(adds(0.95), 1);
  });

  test("works on any span's totals, not as an average of daily ratings", () => {
    const monday = [result(100, { perfect: true })];
    const tuesday = Array.from({ length: 9 }, () => result(70));
    const week = puzzlerRating([...monday, ...tuesday])?.rating ?? 0;
    const [mondays = 0, tuesdays = 0] = [monday, tuesday].map((day) => puzzlerRating(day)?.rating);

    // Points per result 73 → 0.544; perfect 10% → 0.75; solves and botches at 2.375.
    expect(week).toBeCloseTo(((2.375 + 0.544 + 0.75 + 2.375) / 6) * 100, 1);
    expect(week).not.toBeCloseTo((mondays + tuesdays) / 2, 1);
  });
});

test("BEST_RATING is the rating of all perfect results", () => {
  expect(BEST_RATING).toBeCloseTo(158.33, 2);
  expect(puzzlerRating([result(100, { perfect: true })])?.rating).toBeCloseTo(BEST_RATING);
});
