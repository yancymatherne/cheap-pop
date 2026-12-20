import type { Award, Result } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { dates, day, facts, result } from "../fixtures/days";
import { cageMatch } from "./cage-match";
import { championAdvantage } from "./champion-advantage";
import { monsterHeel } from "./monster-heel";
import { oneFall } from "./one-fall";

/** One player's results on one day, a points score for each game in turn. */
const scores = (date: string, player: string, points: number[]): Result[] =>
  points.map((one, index) => result(date, player, `g${index}`, one));

/** Awards as "player on date: detail". */
const said = (awards: Award[]) => awards.map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`);

// Ann takes the vacant belt on January 1.
const vacant = [
  ...scores("2026-01-01", "ann", [90, 90, 90]),
  ...scores("2026-01-01", "ben", [10, 10, 10]),
];

/** Ann the day's best over Ben on each of `days`. */
const run = (days: string[]) =>
  days.flatMap((date) => day(date, "ann", 90).concat(day(date, "ben", 10)));

test("One Fall: take the belt by a single puzzle", () => {
  const results = [
    ...vacant,
    // Ben takes it 2–1, with Cat there too.
    ...scores("2026-01-02", "ann", [50, 50, 90]),
    ...scores("2026-01-02", "ben", [60, 60, 10]),
    ...scores("2026-01-02", "cat", [10, 10, 10]),
    // Ann takes it back 3–0: not by one.
    ...scores("2026-01-03", "ann", [90, 90, 90]),
    ...scores("2026-01-03", "ben", [10, 10, 10]),
  ];
  expect(said(oneFall.evaluate(facts(results)))).toEqual(["ben on 2026-01-02: took the belt 2–1"]);
});

test("Cage Match: a title match won by one puzzle with only the two of them that day", () => {
  const results = [
    ...vacant,
    // Only Ann and Ben: Ann keeps it 2–1.
    ...scores("2026-01-02", "ann", [90, 10, 90]),
    ...scores("2026-01-02", "ben", [10, 90, 10]),
    // Ben takes it 2–1, but Cat played too.
    ...scores("2026-01-03", "ann", [10, 90, 10]),
    ...scores("2026-01-03", "ben", [90, 10, 90]),
    ...scores("2026-01-03", "cat", [50, 50, 50]),
  ];
  expect(said(cageMatch.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-02: kept the belt by one puzzle",
  ]);
});

test("Champion Advantage: the champion keeps the belt on a tie in puzzles won", () => {
  const results = [
    ...vacant,
    ...scores("2026-01-02", "ann", [90, 10, 50]),
    ...scores("2026-01-02", "ben", [10, 90, 50]),
  ];
  expect(said(championAdvantage.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-02: kept the belt on a 1–1 tie",
  ]);
});

test("Monster Heel: the day's best 7 days in a row; a day off ends the run", () => {
  const unbroken = run(dates("2026-01-01", 7));
  expect(said(monsterHeel.evaluate(facts(unbroken)))).toEqual([
    "ann on 2026-01-07: 7 days in a row",
  ]);
  const broken = run(dates("2026-01-01", 8).filter((_, i) => i !== 3));
  expect(monsterHeel.evaluate(facts(broken))).toEqual([]);
});
