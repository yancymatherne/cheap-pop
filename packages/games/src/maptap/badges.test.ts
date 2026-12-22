import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { sharpshooter } from "./badges";

const played = (date: string, values: number[]) =>
  result("maptap", date, { rounds: values.map((value) => ({ value, max: 100 })) });

describe("sharpshooter", () => {
  test("is a 100 on a round that counts triple, not on the others", () => {
    const results = [
      played("2026-12-01", [100, 100, 100, 90, 90]),
      played("2026-12-02", [80, 80, 80, 80, 100]),
    ];
    expect(sharpshooter.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", detail: "100 on round 5" },
    ]);
  });
});
