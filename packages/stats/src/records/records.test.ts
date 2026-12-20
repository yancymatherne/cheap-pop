import type { Facts, Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { ratingMetric } from "../rating";
import { longestReign, mostDaysAsChampion, mostReigns } from "./belt";
import { bestWeek } from "./from-metric";
import { longestStreak } from "./longest-streak";
import { mostInADay } from "./most-in-a-day";
import { perfectRun } from "./perfect-run";

const result = (player: string, date: string, extra: Partial<Result> = {}): Result => ({
  player,
  date,
  game: "connections",
  puzzle: date,
  raw: "",
  points: 80,
  solved: true,
  perfect: false,
  ...extra,
});
const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});
const values = (entries: { player: string; date: string; value: number }[]) =>
  entries.map((entry) => `${entry.player} ${entry.date} ${entry.value}`);

test("longest streak: an entry for each day a streak grows", () => {
  const days = ["2026-01-01", "2026-01-02", "2026-01-04"];
  expect(values(longestStreak.candidates(facts(days.map((d) => result("ann", d)))))).toEqual([
    "ann 2026-01-01 1",
    "ann 2026-01-02 2",
    "ann 2026-01-04 1",
  ]);
  expect(longestStreak.format?.(63)).toBe("63 days");
});

test("most in a day: one entry per player per day", () => {
  const results = [
    result("ann", "2026-01-01"),
    result("ann", "2026-01-01", { game: "maptap" }),
    result("ben", "2026-01-01"),
  ];
  expect(values(mostInADay.candidates(facts(results)))).toEqual([
    "ann 2026-01-01 2",
    "ben 2026-01-01 1",
  ]);
});

describe("perfect run", () => {
  test("counts perfect results in a row in one game; another result ends it", () => {
    const results = [
      result("ann", "2026-01-01", { perfect: true }),
      result("ann", "2026-01-03", { perfect: true }),
      result("ann", "2026-01-02", { perfect: true, game: "maptap" }),
      result("ann", "2026-01-04"),
      result("ann", "2026-01-05", { perfect: true }),
    ];
    expect(
      perfectRun.candidates(facts(results)).map((e) => `${e.game} ${e.date} ${e.value}`),
    ).toEqual([
      "connections 2026-01-01 1",
      "connections 2026-01-03 2",
      "connections 2026-01-05 1",
      "maptap 2026-01-02 1",
    ]);
  });
});

/** `n` results for a player, spread over the week starting `monday`, in different games. */
const week = (player: string, monday: string, n: number, extra: Partial<Result> = {}) =>
  Array.from({ length: n }, (_, i) =>
    result(
      player,
      `${monday.slice(0, 8)}${String(Number(monday.slice(8)) + (i % 7)).padStart(2, "0")}`,
      {
        game: `g${i}`,
        ...extra,
      },
    ),
  );

describe("best week, from a metric", () => {
  const record = bestWeek(ratingMetric, (rating) => rating.toFixed(1));

  test("its ID and label come from the metric", () => {
    expect([record.id, record.label, record.better]).toEqual([
      "best-weekly-puzzler-rating",
      "Best weekly Puzzler Rating",
      "higher",
    ]);
  });

  test("a finished week is entered on its Sunday, for players with enough results", () => {
    const results = [...week("ann", "2026-01-05", 21), ...week("ben", "2026-01-05", 19)];
    const [entry, ...rest] = record.candidates(facts(results));
    expect(rest).toEqual([]);
    expect([entry?.player, entry?.date, entry?.detail]).toEqual([
      "ann",
      "2026-01-11",
      "week of Jan 5",
    ]);
    expect(entry?.value).toBeCloseTo(ratingMetric.compute(facts(results), { player: "ann" })!);
  });

  test("a week the data has not reached the end of is not entered", () => {
    const results = week("ann", "2026-01-05", 21).filter((r) => r.date < "2026-01-11");
    expect(record.candidates(facts(results))).toEqual([]);
  });
});

describe("belt records", () => {
  const games = ["a", "b", "c"];
  /** Ann takes the belt on Jan 1; Ben beats her on Jan 3 and holds it to Jan 5; Ann wins it back. */
  const day = (date: string, player: string, points: number) =>
    games.map((game) => result(player, date, { game, points }));
  const results = [
    ...day("2026-01-01", "ann", 90),
    ...day("2026-01-01", "ben", 80),
    ...day("2026-01-02", "ann", 90),
    ...day("2026-01-02", "ben", 80),
    ...day("2026-01-03", "ann", 70),
    ...day("2026-01-03", "ben", 80),
    ...day("2026-01-05", "ben", 80),
    ...day("2026-01-06", "ann", 90),
    ...day("2026-01-06", "ben", 80),
  ];

  test("longest reign: an entry for each day of each reign", () => {
    expect(values(longestReign.candidates(facts(results)))).toEqual([
      "ann 2026-01-01 1",
      "ann 2026-01-02 2",
      "ben 2026-01-03 1",
      "ben 2026-01-04 2",
      "ben 2026-01-05 3",
      "ann 2026-01-06 1",
    ]);
  });

  test("most reigns: an entry as each reign starts, counting that player's", () => {
    expect(values(mostReigns.candidates(facts(results)))).toEqual([
      "ann 2026-01-01 1",
      "ben 2026-01-03 1",
      "ann 2026-01-06 2",
    ]);
  });

  test("most days as champion: every day held, over every reign", () => {
    expect(values(mostDaysAsChampion.candidates(facts(results))).at(-1)).toBe("ann 2026-01-06 3");
    expect(mostDaysAsChampion.format?.(83)).toBe("83 days");
  });
});
