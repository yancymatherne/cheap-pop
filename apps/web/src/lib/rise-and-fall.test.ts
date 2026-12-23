import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { lifespans, NAMED_GAMES, OTHER, weeklyResults } from "./rise-and-fall";

const played = (game: string, date: string): Result => ({
  date,
  game,
  puzzle: date,
  player: "p_ann",
  raw: "",
  points: 50,
  solved: true,
  perfect: false,
});

describe("weeklyResults", () => {
  test("is results a day, Monday to Sunday, over the days each week covers", () => {
    // Thu Dec 3 starts the data; Wed Dec 16 ends it.
    const results = [
      played("wordle", "2026-12-03"),
      played("wordle", "2026-12-06"),
      played("wordle", "2026-12-08"),
      played("wordle", "2026-12-15"),
    ];
    const { weeks } = weeklyResults(results, "2026-12-16");

    expect(weeks.map((week) => [week.week, week.perDay.wordle])).toEqual([
      ["2026-11-30", 2 / 4],
      ["2026-12-07", 1 / 7],
      ["2026-12-14", 1 / 3],
    ]);
  });

  test("names the games with the most results, and sums the rest as Other", () => {
    const games = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
    const results = games.flatMap((game, index) =>
      Array.from({ length: games.length - index }, () => played(game, "2026-12-01")),
    );
    const chart = weeklyResults(results, "2026-12-01");

    expect(chart.named).toEqual(games.slice(0, NAMED_GAMES));
    expect(chart.other).toBe(true);
    expect(chart.weeks[0]?.perDay[OTHER]).toBe(2 + 1);
  });

  test("has no Other band when every game is named", () => {
    expect(weeklyResults([played("wordle", "2026-12-01")], "2026-12-01").other).toBe(false);
  });

  test("is empty with no results", () => {
    expect(weeklyResults([], "2026-12-01").weeks).toEqual([]);
  });
});

describe("lifespans", () => {
  test("is each game's first and last result, the earliest start first", () => {
    const results = [
      played("moolbak", "2026-12-18"),
      played("wordle", "2026-10-04"),
      played("moolbak", "2026-12-19"),
      played("time-machine", "2026-09-22"),
      played("time-machine", "2026-10-23"),
    ];
    expect(lifespans(results)).toEqual([
      { game: "time-machine", first: "2026-09-22", last: "2026-10-23" },
      { game: "wordle", first: "2026-10-04", last: "2026-10-04" },
      { game: "moolbak", first: "2026-12-18", last: "2026-12-19" },
    ]);
  });
});
