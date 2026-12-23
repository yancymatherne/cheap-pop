import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { spelledOut } from "./badges";

const clue = (date: string, hints: number, slots: number) =>
  result("minute-cryptic", date, { hints, meta: { slots } });

describe("spelledOut", () => {
  test("needs every hint and letter taken", () => {
    const results = [clue("2026-09-16", 10, 11), clue("2026-09-17", 9, 9)];
    expect(spelledOut.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-09-17", detail: "All 9 taken" },
    ]);
  });
});
