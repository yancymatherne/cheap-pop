/**
 * The rule every record must keep: new data never changes who held a record before, or
 * when they took it. This test, not the engine, holds every registered record to it.
 */
import { defineRecord, type Facts, type RecordDef } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { recordHolders } from "../holders";
import { season } from "../fixtures/season";
import { records } from "./index";

const holdersOf = (facts: Facts, record: RecordDef) =>
  recordHolders(facts, [record])[0]!.holders.map(
    (holder) => `${holder.player} since ${holder.since}`,
  );

/**
 * The holders seen in the facts up to some day that the full run does not have: a holder
 * replaced, or taking the record on another day. Empty when the record keeps the rule.
 */
function rewrittenHolders(facts: Facts, record: RecordDef): string[] {
  const full = holdersOf(facts, record);
  const days = [...new Set(facts.results.map((result) => result.date))].toSorted();
  return days.flatMap((day) => {
    const known = { ...facts, results: facts.results.filter((result) => result.date <= day) };
    return holdersOf(known, record).filter((holder, index) => full[index] !== holder);
  });
}

describe("every registered record", () => {
  const facts = season();

  test.each(records.map((record) => [record.id, record] as const))(
    "%s: new data never changes who held it before",
    (_id, record) => {
      expect(rewrittenHolders(facts, record)).toEqual([]);
    },
  );

  test.each(records.map((record) => [record.id, record] as const))(
    "%s: the season breaks it, so the check above is not vacuous",
    (_id, record) => {
      expect(holdersOf(facts, record).length).toBeGreaterThan(1);
    },
  );
});

test("the check catches a record judged by the latest day", () => {
  const latestOnly = defineRecord({
    id: "latest-only",
    label: "Best on the latest day",
    better: "higher",
    candidates(facts) {
      const latest = facts.results.reduce((max, r) => (r.date > max ? r.date : max), "");
      return facts.results
        .filter((r) => r.date === latest)
        .map((r) => ({ player: r.player, value: r.points, date: facts.results[0]!.date }));
    },
  });
  expect(rewrittenHolders(season(), latestOnly)).not.toEqual([]);
});
