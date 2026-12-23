import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { sharkBait } from "./badges";

const run = (date: string, score: number) =>
  result("stat-sharks", date, { meta: { score, statistic: "Strikeouts" } });

describe("sharkBait", () => {
  test("needs a 0/10", () => {
    const results = [run("2026-09-22", 4), run("2026-09-23", 0)];
    expect(sharkBait.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-09-23", detail: "0/10" },
    ]);
  });
});
