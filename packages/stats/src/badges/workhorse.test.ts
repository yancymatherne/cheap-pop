import { Temporal, type Facts, type Result } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { earnAwards } from "../awards";
import { countOut } from "./count-out";
import { workhorse } from "./workhorse";

const day = (n: number) =>
  Temporal.PlainDate.from("2026-11-25")
    .add({ days: n - 1 })
    .toString();
const played = (player: string, days: number[]): Result[] =>
  days.map((n) => ({
    date: day(n),
    game: "geosports",
    puzzle: day(n),
    player,
    raw: "1",
    points: 50,
    solved: true,
    perfect: false,
  }));
const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

test("earns each tier on the day the streak reaches it, across a month end", () => {
  const awards = earnAwards(facts(played("p_a", range(1, 30))), [workhorse]);

  expect(awards.map((a) => [a.earnedOn, a.tier, a.detail])).toEqual([
    [day(7), 1, "7-day streak"],
    [day(30), 2, "30-day streak"],
  ]);
});

test("a missed day starts the count again, and a tier is earned once", () => {
  const awards = earnAwards(
    facts(played("p_a", [...range(1, 6), ...range(8, 14), ...range(16, 22)])),
    [workhorse],
  );

  expect(awards.map((a) => [a.earnedOn, a.tier])).toEqual([[day(14), 1]]);
});

test("two games on one day count once", () => {
  const maptap = played("p_a", range(1, 7));
  for (const result of maptap) result.game = "maptap";

  expect(earnAwards(facts([...played("p_a", range(1, 7)), ...maptap]), [workhorse])).toHaveLength(
    1,
  );
});

test("Count-Out: a streak of 10 days or more ends, on the first day missed", () => {
  // A 10-day streak, a day off (someone else played it), then 9 days and a day off.
  const results = [
    ...played("p_a", range(1, 10)),
    ...played("p_b", [11, 21]),
    ...played("p_a", range(12, 20)),
  ];
  expect(
    countOut.evaluate(facts(results)).map((a) => `${a.player} ${a.earnedOn}: ${a.detail}`),
  ).toEqual([`p_a ${day(11)}: 10-day streak ended`]);
  // Until the data reaches the day missed, the streak goes on.
  expect(countOut.evaluate(facts(played("p_a", range(1, 10))))).toEqual([]);
});
