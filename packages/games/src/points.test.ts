import { describe, expect, test } from "vitest";
import { isBotch, outOf } from "./points";

describe("outOf", () => {
  test("is the value out of the best, as points from 0 to 100", () => {
    expect(outOf(265, 700)).toBeCloseTo(37.86, 2);
    expect(outOf(2800, 2700)).toBe(100);
    expect(outOf(-1, 5)).toBe(0);
  });
});

describe("isBotch", () => {
  test("a botch is a fail or under 40 points, in every game", () => {
    expect(isBotch({ solved: true, points: 40 })).toBe(false);
    expect(isBotch({ solved: true, points: 39.9 })).toBe(true);
    expect(isBotch({ solved: false, points: 100 })).toBe(true);
  });
});
