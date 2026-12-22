import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { oneInAKrillion, twoLanterns } from "./badges";

const played = (date: string, tiers: string[]) =>
  result("krillion", date, { rounds: tiers.map((tier) => ({ tier })) });

describe("twoLanterns", () => {
  test("needs two lanterns in one puzzle", () => {
    const results = [
      played("2026-12-01", ["🏮", "🦑", "🐟", "🦑", "🐟", "🦑", "🐟"]),
      played("2026-12-02", ["🏮", "🦑", "🏮", "🦑", "🐟", "🦑", "🐟"]),
    ];
    expect(twoLanterns.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", detail: "2 lanterns" },
    ]);
  });
});

describe("oneInAKrillion", () => {
  test("is earned on the day of the first 🌟", () => {
    const results = [
      played("2026-12-01", ["🏮", "🏮", "🦑", "🐟", "🦑", "🦑", "🫧"]),
      played("2026-12-02", ["🌟", "🏮", "🦑", "🐟", "🦑", "🦑", "🫧"]),
    ];
    expect(oneInAKrillion.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", tier: 1, detail: "A 🌟 answer, worth 100" },
    ]);
  });
});
