import { Temporal, defineBadge, type Facts, type Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { earnAwards } from "./awards";

const day = (n: number) =>
  Temporal.PlainDate.from("2026-12-01")
    .add({ days: n - 1 })
    .toString();
const result = (player: string, n: number): Result => ({
  date: day(n),
  game: "geosports",
  puzzle: day(n),
  player,
  raw: "50",
  points: 50,
  solved: true,
  perfect: false,
});
const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

/** A badge of `kind` that awards every result, at a rising tier, latest first. */
const each = (kind: "once" | "tiered" | "perPeriod") =>
  defineBadge({
    id: kind.toLowerCase(),
    name: kind,
    icon: "⭐",
    rule: "A test badge.",
    kind,
    evaluate: ({ results }) =>
      results
        .map((r, index) => ({ player: r.player, earnedOn: r.date, tier: index + 1 }))
        .toReversed(),
  });

describe("earnAwards", () => {
  const mine = [result("p_a", 1), result("p_a", 2), result("p_a", 3)];
  const days = (kind: "once" | "tiered" | "perPeriod", results = mine) =>
    earnAwards(facts(results), [each(kind)]).map((award) => [award.earnedOn, award.tier]);

  test("once keeps the earliest award, tiered each tier, per period each period", () => {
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

  test("sorts by day, then badge, then player", () => {
    const awards = earnAwards(facts([result("p_b", 1), result("p_a", 1), result("p_a", 2)]), [
      each("once"),
      each("perPeriod"),
    ]);

    expect(awards.map((a) => [a.earnedOn, a.badge.id, a.player])).toEqual([
      [day(1), "once", "p_a"],
      [day(1), "once", "p_b"],
      [day(1), "perperiod", "p_a"],
      [day(1), "perperiod", "p_b"],
      [day(2), "perperiod", "p_a"],
    ]);
  });

  test("refuses two badges with one id", () => {
    expect(() => earnAwards(facts(mine), [each("once"), each("once")])).toThrow('"once"');
  });
});
