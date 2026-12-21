import { expect, test } from "vitest";
import { perResults } from "./per-results";

test("builds once per results array, and again for a new one", () => {
  let built = 0;
  const total = perResults((results: readonly number[]) => {
    built++;
    return results.reduce((sum, n) => sum + n, 0);
  });
  const results = [1, 2, 3];

  expect([total(results), total(results)]).toEqual([6, 6]);
  expect(built).toBe(1);
  // Filtered results are a new array, with their own answer.
  expect(total(results.filter((n) => n > 1))).toBe(5);
  expect(built).toBe(2);
});
