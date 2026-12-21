import { describe, expect, test } from "vitest";
import { mean } from "./mean";

describe("mean", () => {
  test("of numbers", () => {
    expect(mean([40, 60, 80])).toBe(60);
  });

  test("of a number taken from each item", () => {
    expect(mean([{ points: 0 }, { points: 50 }], (item) => item.points)).toBe(25);
  });

  test("undefined for none, not 0", () => {
    expect(mean([])).toBeUndefined();
    expect(mean([], (item: { points: number }) => item.points)).toBeUndefined();
  });
});
