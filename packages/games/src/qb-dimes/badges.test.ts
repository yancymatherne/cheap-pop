import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { goldJacket, pickedApart } from "./badges";

const day = (date: string, title: string, picks = 0) =>
  result("qb-dimes", date, { meta: { rating: 100, dimes: 0, picks, title } });

describe("goldJacket", () => {
  test("is earned on the first Hall of Fame day", () => {
    const results = [day("2026-12-10", "MVP"), day("2026-12-11", "Hall of Fame")];
    expect(goldJacket.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-11", tier: 1, detail: "A Hall of Fame day" },
    ]);
  });
});

describe("pickedApart", () => {
  test("needs two picks in one day", () => {
    const results = [day("2026-12-10", "Scout team", 1), day("2026-12-11", "Scout team", 2)];
    expect(pickedApart.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-11", detail: "2 picks" },
    ]);
  });
});
