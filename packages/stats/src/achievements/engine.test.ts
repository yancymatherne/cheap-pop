import { Temporal, defineAchievement, type Facts, type Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { earnAwards } from "./engine";

const result = (player: string, date: string, points = 50): Result => ({
  date,
  game: "geosports",
  puzzle: date,
  player,
  raw: `${points}`,
  points,
  solved: true,
  perfect: false,
});
const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});
const day = (n: number) =>
  Temporal.PlainDate.from("2026-12-01")
    .add({ days: n - 1 })
    .toString();

/** Whoever has the most points so far, dated on the latest day: it changes as data grows. */
const leader = defineAchievement({
  id: "leader",
  name: "Leader",
  icon: "👑",
  kind: "once",
  evaluate({ results }) {
    const totals = Map.groupBy(results, (r) => r.player);
    const [best] = [...totals].toSorted(
      ([, a], [, b]) => b.reduce((n, r) => n + r.points, 0) - a.reduce((n, r) => n + r.points, 0),
    );
    const latest = results
      .map((r) => r.date)
      .toSorted()
      .at(-1);
    return best && latest ? [{ player: best[0], earnedOn: latest }] : [];
  },
});

/** An achievement of `kind` that awards each result, at a rising tier. */
const each = (kind: "once" | "tiered" | "perPeriod") =>
  defineAchievement({
    id: kind.toLowerCase(),
    name: kind,
    icon: "⭐",
    kind,
    evaluate: ({ results: known }) =>
      known.map((r, index) => ({ player: r.player, earnedOn: r.date, tier: index + 1 })),
  });

describe("earnAwards", () => {
  const results = [
    result("p_a", day(1), 90),
    result("p_b", day(1), 10),
    result("p_b", day(2), 100),
    result("p_b", day(3), 100),
  ];

  test("keeps an award from the day it was first earned, and the same data gives the same days", () => {
    const awards = earnAwards(facts(results), [leader]);

    expect(awards).toEqual([
      { achievement: "leader", player: "p_a", earnedOn: day(1) },
      { achievement: "leader", player: "p_b", earnedOn: day(2) },
    ]);
    expect(earnAwards(facts(results.toReversed()), [leader])).toEqual(awards);
  });

  test("new data never revokes an award or moves its day", () => {
    const all = earnAwards(facts(results), [leader]);
    for (const n of [1, 2, 3]) {
      const sofar = earnAwards(facts(results.filter((r) => r.date <= day(n))), [leader]);
      expect(all).toEqual(expect.arrayContaining(sofar));
    }
  });

  test("an award dated after the day being replayed waits for that day", () => {
    const early = defineAchievement({
      id: "early",
      name: "Early",
      icon: "⏰",
      kind: "once",
      // Claims the last day of the month from the first day on: not known until then.
      evaluate: ({ results: known }) =>
        known.length > 0 ? [{ player: "p_a", earnedOn: day(31) }] : [],
    });

    expect(earnAwards(facts(results), [early])).toEqual([]);
    expect(earnAwards(facts([...results, result("p_a", day(31))]), [early])).toEqual([
      { achievement: "early", player: "p_a", earnedOn: day(31) },
    ]);
  });

  test("tiered keeps each level, per period keeps each period, once keeps one", () => {
    const mine = [result("p_a", day(1)), result("p_a", day(2)), result("p_a", day(3))];
    const days = (kind: "once" | "tiered" | "perPeriod") =>
      earnAwards(facts(mine), [each(kind)]).map((award) => [award.earnedOn, award.tier]);

    expect(days("once")).toEqual([[day(1), 1]]);
    expect(days("tiered")).toEqual([
      [day(1), 1],
      [day(2), 2],
      [day(3), 3],
    ]);
    expect(days("perPeriod")).toEqual([
      [day(1), 1],
      [day(2), 2],
      [day(3), 3],
    ]);
  });

  test("refuses two achievements with one id", () => {
    expect(() => earnAwards(facts(results), [leader, leader])).toThrow('"leader"');
  });
});
