import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { holeInOne } from "./badges";

const day = (date: string, holes: number[]) =>
  result("closest-to-the-pin", date, {
    rounds: holes.map((value) => ({ value, max: 100 })),
    meta: { score: holes.reduce((sum, hole) => sum + hole, 0) },
  });

describe("holeInOne", () => {
  test("is earned on the first day with a hole of 100", () => {
    const results = [day("2026-12-22", [99, 68, 0]), day("2026-12-23", [100, 37, 76])];
    expect(holeInOne.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-23", tier: 1, detail: "A hole in one" },
    ]);
  });

  test("counts a day with two holes of 100 once", () => {
    const results = [day("2026-12-23", [100, 100, 40])];
    expect(holeInOne.evaluate(factsOf(results))).toHaveLength(1);
  });
});
