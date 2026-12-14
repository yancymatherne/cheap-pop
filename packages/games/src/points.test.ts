import { describe, expect, test } from "vitest";
import type { Share } from "./define";
import { calibrated } from "./points";

type Meta = { score: number };

const share = (score: number | undefined, solved = true): Share<Meta> => ({
  start: 0,
  end: 0,
  puzzle: { number: 1 },
  raw: "",
  solved,
  perfect: false,
  ...(score !== undefined && { meta: { score } }),
});

const score = { label: "score", of: (s: Pick<Share<Meta>, "meta">) => s.meta?.score };
const higher = calibrated<Meta>(
  { version: 2, average: 800, standardDeviation: 100 },
  "higher",
  score,
);
const lower = calibrated<Meta>({ version: 2, average: 3, standardDeviation: 1 }, "lower", score);

describe("calibrated points", () => {
  test("the average is 75 and each standard deviation is 15", () => {
    expect(higher.points.of(share(800))).toBe(75);
    expect(higher.points.of(share(900))).toBe(90);
    expect(higher.points.of(share(700))).toBe(60);
  });

  test("fewer is better when lower is better", () => {
    expect(lower.points.of(share(2))).toBe(90);
    expect(lower.points.of(share(4))).toBe(60);
  });

  test("points stay within 0 to 100", () => {
    expect(higher.points.of(share(1200))).toBe(100);
    expect(higher.points.of(share(100))).toBe(0);
  });

  test("no score is 0 points", () => {
    expect(higher.points.of(share(undefined, false))).toBe(0);
  });

  test("a botch is a fail or under 40 points", () => {
    expect(higher.botch(share(570))).toBe(false); // 40.5 points
    expect(higher.botch(share(560))).toBe(true); // 39 points
    expect(higher.botch(share(900, false))).toBe(true);
  });

  test("the version is kept", () => {
    expect(higher.points.version).toBe(2);
  });
});
