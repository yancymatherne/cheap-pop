import { defineRecord, type Entry } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { brokenRecords, recordHolders } from "./holders";

const FACTS = { results: [], chatDays: [], context: { players: [], games: [] } };
const record = (id: string, entries: Entry[], better: "higher" | "lower" = "higher") =>
  defineRecord({ id, label: id, better, candidates: () => entries });
const e = (player: string, value: number, date: string): Entry => ({ player, value, date });
const holders = (...entries: Entry[]) =>
  recordHolders(FACTS, [record("r", entries)])[0]!.holders.map(
    (h) =>
      `${h.player} holds ${h.value}, took it ${h.since}, raised ${h.date}` +
      (h.tiedWith ? `, tied with ${h.tiedWith.join(" and ")}` : ""),
  );

describe("recordHolders", () => {
  test("an entry that beats the record makes its player the holder; equal is not enough", () => {
    expect(
      holders(e("ann", 5, "2026-01-02"), e("ben", 5, "2026-01-03"), e("ben", 6, "2026-01-04")),
    ).toEqual([
      "ann holds 5, took it 2026-01-02, raised 2026-01-02",
      "ben holds 6, took it 2026-01-04, raised 2026-01-04",
    ]);
  });

  test("an equal entry the same day shares the record, until it is raised", () => {
    expect(
      holders(
        e("ann", 5, "2026-01-02"),
        e("ben", 5, "2026-01-02"),
        e("cat", 5, "2026-01-02"),
        e("dan", 5, "2026-01-03"),
      ),
    ).toEqual(["ann holds 5, took it 2026-01-02, raised 2026-01-02, tied with ben and cat"]);
    expect(
      holders(e("ann", 5, "2026-01-02"), e("ben", 5, "2026-01-02"), e("ann", 6, "2026-01-04")),
    ).toEqual(["ann holds 6, took it 2026-01-02, raised 2026-01-04"]);
  });

  test("beating your own record raises it and keeps when you took it", () => {
    expect(
      holders(e("ann", 1, "2026-01-01"), e("ann", 2, "2026-01-02"), e("ann", 3, "2026-01-03")),
    ).toEqual(["ann holds 3, took it 2026-01-01, raised 2026-01-03"]);
  });

  test("entries count in date order, whatever order they come in", () => {
    expect(holders(e("ben", 9, "2026-01-05"), e("ann", 4, "2026-01-01"))).toEqual([
      "ann holds 4, took it 2026-01-01, raised 2026-01-01",
      "ben holds 9, took it 2026-01-05, raised 2026-01-05",
    ]);
  });

  test("on one day the best entry goes first, so a lesser one never holds it", () => {
    expect(holders(e("ann", 3, "2026-01-01"), e("ben", 7, "2026-01-01"))).toEqual([
      "ben holds 7, took it 2026-01-01, raised 2026-01-01",
    ]);
  });

  test("lower is better when the record says so", () => {
    const [result] = recordHolders(FACTS, [
      record("fast", [e("ann", 40, "2026-01-01"), e("ben", 31, "2026-01-02")], "lower"),
    ]);
    expect(result!.holders.map((h) => h.player)).toEqual(["ann", "ben"]);
  });

  test("a record with no entries has no holders; two records sharing an ID throw", () => {
    expect(recordHolders(FACTS, [record("r", [])])[0]!.holders).toEqual([]);
    expect(() => recordHolders(FACTS, [record("r", []), record("r", [])])).toThrow(/"r"/);
  });
});

test("brokenRecords: records taken from someone else, the most recently taken first", () => {
  const all = recordHolders(FACTS, [
    record("old", [e("ann", 1, "2026-01-01"), e("ben", 2, "2026-01-05")]),
    record("new", [
      e("cat", 1, "2026-01-01"),
      e("dan", 2, "2026-01-09"),
      e("ann", 3, "2026-01-10"),
    ]),
    record("kept", [e("ann", 1, "2026-01-01"), e("ann", 2, "2026-01-20")]),
  ]);
  expect(
    brokenRecords(all).map(
      (b) => `${b.record.id}: ${b.holder.player} took it from ${b.previous.player}`,
    ),
  ).toEqual(["new: ann took it from dan", "old: ben took it from ann"]);
});
