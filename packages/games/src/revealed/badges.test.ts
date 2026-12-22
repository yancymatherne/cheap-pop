import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { grandSlam } from "./badges";
import { CATEGORIES } from "./parse";

const solved = (date: string, category: string, extra = {}) =>
  result("revealed", date, { meta: { reveals: 2, category }, ...extra });

describe("grandSlam", () => {
  const categories = [...CATEGORIES];

  test("is earned on the day the last category is solved", () => {
    const results = categories.map((category, day) => solved(`2026-12-0${day + 1}`, category));
    expect(grandSlam.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-06", detail: "Every category" },
    ]);
  });

  test("doesn't count a failed puzzle", () => {
    const results = categories.map((category, day) =>
      solved(`2026-12-0${day + 1}`, category, { solved: day > 0 }),
    );
    expect(grandSlam.evaluate(factsOf(results))).toEqual([]);
  });
});
