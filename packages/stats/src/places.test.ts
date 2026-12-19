import { describe, expect, test } from "vitest";
import { placesOf } from "./places";

describe("placesOf", () => {
  test("ties share a rank, and the next rank skips", () => {
    expect(placesOf([90, 80, 90, 70])).toEqual([1, 3, 1, 4]);
  });

  test("lower can be better", () => {
    expect(placesOf([3, 1, 2, 1], "lower")).toEqual([4, 1, 3, 1]);
  });
});
