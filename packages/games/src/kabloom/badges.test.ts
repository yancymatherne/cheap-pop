import { describe, expect, test } from "vitest";
import { decemberDays, factsOf, result } from "../_fixtures/result";
import { generationalTalent, quickCount } from "./badges";

const climbed = (date: string, score: number, timeSec?: number) =>
  result("kabloom", date, { meta: { score }, ...(timeSec !== undefined && { timeSec }) });

describe("quickCount", () => {
  test("counts climbs to the top in 30 seconds or less, with tiers at the 1st and 10th", () => {
    const [first = "", ...rest] = decemberDays(11);
    const results = [
      // 31 seconds is too slow; an 8/8 with no time line can't count; a 7/8 never reached the top.
      climbed(first, 8, 31),
      climbed(first, 8),
      climbed(first, 7, 20),
      ...rest.map((day) => climbed(day, 8, 30)),
    ];
    expect(quickCount.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-02", tier: 1, detail: "The top in 30 seconds or less" },
      {
        player: "p_ann",
        earnedOn: "2026-12-11",
        tier: 2,
        detail: "The top in 30 seconds or less, 10 times",
      },
    ]);
  });
});

const timed = (date: string, fasterThan: number) =>
  result("kabloom", date, { timeSec: 40, meta: { score: 8, fasterThan } });

describe("generationalTalent", () => {
  test("counts climbs faster than 99% of the day's, with tiers at the 1st and 10th", () => {
    const [first = "", ...rest] = decemberDays(11);
    // 98% is not enough.
    const results = [timed(first, 98), ...rest.map((day) => timed(day, 99))];
    expect(generationalTalent.evaluate(factsOf(results))).toEqual([
      {
        player: "p_ann",
        earnedOn: "2026-12-02",
        tier: 1,
        detail: "The top faster than 99% of the day's climbers",
      },
      {
        player: "p_ann",
        earnedOn: "2026-12-11",
        tier: 2,
        detail: "The top faster than 99% of the day's climbers, 10 times",
      },
    ]);
  });
});
