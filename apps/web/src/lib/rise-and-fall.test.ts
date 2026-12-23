import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { lifespans, monthlyResults, NAMED_GAMES, OTHER } from "./rise-and-fall";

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

describe("monthlyResults", () => {
  test("is results a day, over the days each month covers", () => {
    const results = [
      played("wordle", "2026-09-21"),
      played("wordle", "2026-09-30"),
      played("wordle", "2026-10-15"),
      played("wordle", "2026-11-02"),
    ];
    const { months } = monthlyResults(results, "2026-11-05");

    expect(months.map((month) => [month.month, month.perDay.wordle])).toEqual([
      ["2026-09", 2 / 10],
      ["2026-10", 1 / 31],
      ["2026-11", 1 / 5],
    ]);
  });

  test("names the games with the most results, and sums the rest as Other", () => {
    const games = ["a", "b", "c", "d", "e", "f", "g"];
    const results = games.flatMap((game, index) =>
      Array.from({ length: games.length - index }, () => played(game, "2026-12-01")),
    );
    const chart = monthlyResults(results, "2026-12-01");

    expect(chart.named).toEqual(games.slice(0, NAMED_GAMES));
    expect(chart.other).toBe(true);
    expect(chart.months[0]?.perDay[OTHER]).toBe(2 + 1);
  });

  test("has no Other band when every game is named", () => {
    expect(monthlyResults([played("wordle", "2026-12-01")], "2026-12-01").other).toBe(false);
  });

  test("is empty with no results", () => {
    expect(monthlyResults([], "2026-12-01").months).toEqual([]);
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
