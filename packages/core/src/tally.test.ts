import { describe, expect, test } from "vitest";
import type { Result } from "./facts";
import { tallyAwards } from "./tally";

const result = (player: string, date: string): Result => ({
  date,
  game: "g",
  puzzle: date,
  player,
  raw: "",
  points: 100,
  solved: true,
  perfect: true,
});

describe("tallyAwards", () => {
  test("earns each tier on the day a player's count reaches it, counting in date order", () => {
    // Ann's tenth is on the 12th, whatever order the results come in.
    const days = Array.from({ length: 12 }, (_, i) => `2026-12-${String(12 - i).padStart(2, "0")}`);
    const results = [result("p_ben", "2026-12-05"), ...days.map((day) => result("p_ann", day))];
    expect(tallyAwards(results, (n) => `${n} so far`)).toEqual([
      { player: "p_ann", earnedOn: "2026-12-01", tier: 1, detail: "1 so far" },
      { player: "p_ben", earnedOn: "2026-12-05", tier: 1, detail: "1 so far" },
      { player: "p_ann", earnedOn: "2026-12-10", tier: 2, detail: "10 so far" },
    ]);
  });
});
