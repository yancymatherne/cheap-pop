import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { rockBottom } from "./badges";

const mine = (date: string, depth: number) =>
  result("moolbak", date, { meta: { depth, category: "Geography" } });

describe("rockBottom", () => {
  test("needs a mine that ends at 50 m", () => {
    const results = [mine("2026-12-18", 60), mine("2026-12-19", 50)];
    expect(rockBottom.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-19", detail: "50 m" },
    ]);
  });
});
