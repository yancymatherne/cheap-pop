import { describe, expect, test } from "vitest";
import { decemberDays, factsOf, result } from "../_fixtures/result";
import { fastestOnTheWire } from "./badges";

const played = (date: string, right: number, score: number) =>
  result("tightrope", date, {
    rounds: Array.from({ length: 9 }, (_, i) => ({ tier: i < right ? "✅" : "💔" })),
    meta: { score },
  });

describe("fastestOnTheWire", () => {
  test("counts all-nine-right games averaging 250 a question, with tiers at the 1st and 10th", () => {
    const [first = "", ...rest] = decemberDays(11);
    const results = [
      // 2,600 is 288 a question, but one was wrong.
      played(first, 8, 2600),
      // 2,240 is 248 a question: too slow.
      played(first, 9, 2240),
      // 2,250 is 250 a question.
      ...rest.map((day) => played(day, 9, 2250)),
    ];
    expect(fastestOnTheWire.evaluate(factsOf(results))).toEqual([
      {
        player: "p_ann",
        earnedOn: "2026-12-02",
        tier: 1,
        detail: "All nine right, 250+ points a question",
      },
      {
        player: "p_ann",
        earnedOn: "2026-12-11",
        tier: 2,
        detail: "All nine right, 250+ points a question, 10 times",
      },
    ]);
  });
});
