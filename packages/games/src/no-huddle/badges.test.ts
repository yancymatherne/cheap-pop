import { describe, expect, test } from "vitest";
import { factsOf, result } from "../_fixtures/result";
import { gooseEgg, houseCall } from "./badges";

const drive = (date: string, yards: number, houseCalls = 0) =>
  result("no-huddle", date, { meta: { yards, houseCalls } });

describe("houseCall", () => {
  test("is earned on the day of the first House Call", () => {
    const results = [drive("2026-12-20", 65), drive("2026-12-21", 65, 1)];
    expect(houseCall.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-21", tier: 1, detail: "A 🏈 House Call" },
    ]);
  });
});

describe("gooseEgg", () => {
  test("needs a drive for 0 net yards or fewer", () => {
    const results = [drive("2026-12-20", 27), drive("2026-12-21", 0), drive("2026-12-22", -5)];
    expect(gooseEgg.evaluate(factsOf(results)).map((award) => award.earnedOn)).toEqual([
      "2026-12-21",
      "2026-12-22",
    ]);
  });
});
