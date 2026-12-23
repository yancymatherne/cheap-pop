import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { lifespans, weeklyResults } from "./rise-and-fall";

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
    const weeks = weeklyResults(results, "2026-12-16");

    expect(weeks.map((week) => [week.week, week.byGame.wordle])).toEqual([
      ["2026-11-30", 2 / 4],
      ["2026-12-07", 1 / 7],
      ["2026-12-14", 1 / 3],
    ]);
  });

  test("gives all games' results a day, and each game's", () => {
    const results = [
      played("wordle", "2026-12-01"),
      played("wordle", "2026-12-02"),
      played("connections", "2026-12-02"),
    ];
    const [week] = weeklyResults(results, "2026-12-02");

    expect(week).toEqual({
      week: "2026-11-30",
      total: 3 / 2,
      byGame: { wordle: 2 / 2, connections: 1 / 2 },
    });
  });

  test("is empty with no results", () => {
    expect(weeklyResults([], "2026-12-01")).toEqual([]);
  });
});

describe("lifespans", () => {
  test("splits a game's days into runs, a gap of a day or more between them", () => {
    const results = [
      played("wordle", "2026-12-01"),
      played("wordle", "2026-12-02"),
      played("wordle", "2026-12-02"),
      played("wordle", "2026-12-04"),
      played("wordle", "2026-12-30"),
      played("wordle", "2026-12-31"),
    ];
    expect(lifespans(results)[0]?.runs).toEqual([
      { from: "2026-12-01", to: "2026-12-02" },
      { from: "2026-12-04", to: "2026-12-04" },
      { from: "2026-12-30", to: "2026-12-31" },
    ]);
  });

  test("is each game's first and last result, the earliest start first", () => {
    const results = [
      played("moolbak", "2026-12-18"),
      played("wordle", "2026-10-04"),
      played("moolbak", "2026-12-19"),
      played("time-machine", "2026-09-22"),
      played("time-machine", "2026-10-23"),
    ];
    expect(lifespans(results)).toEqual([
      {
        game: "time-machine",
        first: "2026-09-22",
        last: "2026-10-23",
        runs: [
          { from: "2026-09-22", to: "2026-09-22" },
          { from: "2026-10-23", to: "2026-10-23" },
        ],
      },
      {
        game: "wordle",
        first: "2026-10-04",
        last: "2026-10-04",
        runs: [{ from: "2026-10-04", to: "2026-10-04" }],
      },
      {
        game: "moolbak",
        first: "2026-12-18",
        last: "2026-12-19",
        runs: [{ from: "2026-12-18", to: "2026-12-19" }],
      },
    ]);
  });
});
