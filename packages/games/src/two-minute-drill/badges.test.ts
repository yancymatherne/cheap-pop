import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { outcoached } from "./badges";

const drive = (date: string, beatCoach: boolean) =>
  result("two-minute-drill", date, { meta: { betterThan: 50, beatCoach } });

describe("outcoached", () => {
  test("is earned on the first day the real coach is beaten", () => {
    const results = [drive("2026-10-17", false), drive("2026-10-18", true)];
    expect(outcoached.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-10-18", tier: 1, detail: "Beat the real coach" },
    ]);
  });
});
