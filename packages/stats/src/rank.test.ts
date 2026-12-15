import { describe, expect, test } from "vitest";
import { ranks } from "./rank";

describe("ranks", () => {
  test("ties share a rank, and the next rank skips", () => {
    expect(ranks([90, 80, 90, 70])).toEqual([1, 3, 1, 4]);
  });

  test("lower can be better", () => {
    expect(ranks([3, 1, 2, 1], "lower")).toEqual([4, 1, 3, 1]);
  });
});
