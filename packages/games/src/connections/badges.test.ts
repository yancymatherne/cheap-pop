import { describe, expect, test } from "vitest";
import { decemberDays, factsOf, result } from "../_fixtures/result";
import { cardInReverse, purpleFirst } from "./badges";

const played = (date: string, groupOrder: string[], extra = {}) =>
  result("connections", date, { meta: { mistakes: 0, groupOrder }, ...extra });

describe("purpleFirst", () => {
  test("counts solves that found purple first, earning tiers at the 1st and 10th", () => {
    const [first = "", ...rest] = decemberDays(12);
    const results = [
      played(first, ["yellow", "purple", "green", "blue"]),
      // Purple first but failed: doesn't count.
      played(first, ["purple"], { solved: false }),
      ...rest.map((day) => played(day, ["purple", "yellow", "green", "blue"])),
    ];
    expect(purpleFirst.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", tier: 1, detail: "Found purple first and solved" },
      { player: "p_ann", earnedOn: "2026-12-11", tier: 2, detail: "Purple first 10 times" },
    ]);
  });
});

describe("cardInReverse", () => {
  test("is earned only for the groups hardest to easiest", () => {
    const results = [
      played("2026-12-01", ["purple", "blue", "yellow", "green"]),
      played("2026-12-02", ["purple", "blue", "green", "yellow"]),
    ];
    expect(cardInReverse.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", detail: "Purple, blue, green, yellow" },
    ]);
  });
});
