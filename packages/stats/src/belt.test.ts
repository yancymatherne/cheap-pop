import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { championTime, currentReign, reignDays, mainEvent, titleHistory, type Reign } from "./belt";

const GAMES = ["a", "b", "c", "d", "e"];

/** One player's results on a day: their points on games a, b, c… in order. */
const day = (date: string, player: string, ...points: number[]): Result[] =>
  points.map((value, index) => ({
    date,
    player,
    game: GAMES[index]!,
    puzzle: date,
    raw: `${value}`,
    points: value,
    solved: true,
    perfect: false,
  }));

const reigns = (history: readonly Reign[]) =>
  history.map(
    (r) => `${r.player} ${r.from}..${r.to ?? "now"}` + (r.lostTo ? ` lost to ${r.lostTo}` : ""),
  );

describe("titleHistory", () => {
  test("the first day's clear best takes the belt", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
    ];
    expect(reigns(titleHistory(results))).toEqual(["ann 2026-01-01..now"]);
  });

  test("a challenger who wins more shared puzzles takes it; a tie stays with the champ", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      // A tie on puzzles won (1–1, one even): ann keeps it.
      ...day("2026-01-02", "ann", 90, 50, 70),
      ...day("2026-01-02", "ben", 50, 90, 70),
      // Ben wins 2–1: the belt changes hands; the day is his.
      ...day("2026-01-03", "ann", 90, 50, 50),
      ...day("2026-01-03", "ben", 10, 60, 60),
    ];
    expect(reigns(titleHistory(results))).toEqual([
      "ann 2026-01-01..2026-01-02 lost to ben",
      "ben 2026-01-03..now",
    ]);
  });

  test("puzzles won decide it, not points: one big game does not", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-02", "ann", 100, 50, 50),
      ...day("2026-01-02", "ben", 0, 51, 51),
    ];
    expect(currentReign(titleHistory(results))?.player).toBe("ben");
  });

  test("fewer than 3 shared puzzles is no title match", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-02", "ann", 10, 10),
      ...day("2026-01-02", "ben", 90, 90),
    ];
    expect(reigns(titleHistory(results))).toEqual(["ann 2026-01-01..now"]);
  });

  test("of several winners the best record against the champ takes it, then the margin", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-02", "ann", 50, 50, 50),
      ...day("2026-01-02", "ben", 60, 60, 40),
      ...day("2026-01-02", "cat", 60, 60, 60),
    ];
    expect(currentReign(titleHistory(results))?.player).toBe("cat");
  });

  test("two winners with the same record and margin: the champ keeps it", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-02", "ann", 50, 50, 50),
      ...day("2026-01-02", "ben", 60, 60, 60),
      ...day("2026-01-02", "cat", 60, 60, 60),
    ];
    expect(currentReign(titleHistory(results))?.player).toBe("ann");
  });

  test("seven days away vacates the belt; the next clear day's best takes it", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-07", "ben", 80, 80, 80),
      ...day("2026-01-08", "ben", 80, 80, 80),
    ];
    // Away Jan 2–7: six days, still champ. Jan 8 is the seventh: vacated, Ben takes it.
    expect(reigns(titleHistory(results))).toEqual([
      "ann 2026-01-01..2026-01-07",
      "ben 2026-01-08..now",
    ]);
  });

  test("a champ back after more than seven days with no data at all has still lost it", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
      ...day("2026-01-20", "ann", 10, 10, 10),
      ...day("2026-01-20", "ben", 80, 80, 80),
    ];
    expect(reigns(titleHistory(results))).toEqual([
      "ann 2026-01-01..2026-01-07",
      "ben 2026-01-20..now",
    ]);
  });

  test("the day's best needs a match: one game does not outrank a regular who lost one", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80, 80),
      ...day("2026-01-01", "cat", 100),
    ];
    // Cat has no match (one game), scoring nothing; Ben, at −3, must not lose to that.
    expect(reigns(titleHistory(results))).toEqual(["ann 2026-01-01..now"]);
    const vacant = [...day("2026-01-01", "ben", 80, 80, 80), ...day("2026-01-01", "cat", 100)];
    expect(titleHistory(vacant)).toEqual([]);
  });

  test("a day without a clear best leaves the belt vacant", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 50, 70),
      ...day("2026-01-01", "ben", 50, 90, 70),
    ];
    expect(titleHistory(results)).toEqual([]);
  });

  test("a late result counts on its day and can change the history", () => {
    const before = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 80, 80, 80),
    ];
    const late = day("2026-01-01", "cat", 100, 100, 100);
    expect(currentReign(titleHistory(before))?.player).toBe("ann");
    expect(currentReign(titleHistory([...before, ...late]))?.player).toBe("cat");
  });
});

test("reign length, the current champion and each player's time with the belt", () => {
  const history: Reign[] = [
    { player: "ann", from: "2026-01-01", to: "2026-01-02", lostTo: "ben" },
    { player: "ben", from: "2026-01-03", to: "2026-01-09" },
    { player: "ann", from: "2026-01-10" },
  ];
  expect(reignDays(history[0]!, "2026-01-12")).toBe(2);
  expect(reignDays(history[2]!, "2026-01-12")).toBe(3);
  expect(currentReign(history)?.player).toBe("ann");
  expect(currentReign(history.slice(0, 2))).toBeUndefined();
  expect(championTime(history, "ann", "2026-01-12")).toEqual({ reigns: 2, days: 5 });
  expect(championTime(history, "cat", "2026-01-12")).toEqual({ reigns: 0, days: 0 });
});

const event = (results: Result[]) => mainEvent(results, titleHistory(results));

describe("mainEvent", () => {
  test("the champion going into the newest day, and each match so far, most won first", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 10, 10, 10),
      // Ben takes two of three from Ann tonight; Cat shares only two puzzles, so no match.
      ...day("2026-01-02", "ann", 50, 50, 90),
      ...day("2026-01-02", "ben", 60, 60, 10),
      ...day("2026-01-02", "cat", 99, 99),
      ...day("2026-01-02", "dan", 10, 10, 10, 10),
    ];
    expect(event(results)).toEqual({
      kind: "title defense",
      date: "2026-01-02",
      champion: "ann",
      posted: true,
      matches: [
        { challenger: "ben", won: 2, lost: 1, margin: -60, shared: 3 },
        { challenger: "dan", won: 0, lost: 3, margin: -160, shared: 3 },
      ],
    });
  });

  test("no matches until the champion posts", () => {
    const champion = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 10, 10, 10),
    ];
    expect(event([...champion, ...day("2026-01-02", "ben", 50, 50, 50)])).toEqual({
      kind: "title defense",
      date: "2026-01-02",
      champion: "ann",
      posted: false,
      matches: [],
    });
  });

  test("a battle royal for a vacant belt: everyone's standings, and who leads", () => {
    // Nobody held the belt going into the first day.
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 50, 50, 50),
      ...day("2026-01-01", "cat", 10, 10, 10),
    ];
    expect(event(results)).toEqual({
      kind: "battle royal",
      date: "2026-01-01",
      standings: [
        { player: "ann", won: 6, lost: 0, margin: 360, opponents: 2, puzzles: 3 },
        { player: "ben", won: 3, lost: 3, margin: 0, opponents: 2, puzzles: 3 },
        { player: "cat", won: 0, lost: 6, margin: -360, opponents: 2, puzzles: 3 },
      ],
      leader: "ann",
    });
  });

  test("a champ away a seventh day vacates the belt that day: a battle royal, not a defense", () => {
    const results = [
      ...day("2026-01-01", "ann", 90, 90, 90),
      ...day("2026-01-01", "ben", 10, 10, 10),
      ...day("2026-01-08", "ben", 50, 50, 50),
      ...day("2026-01-08", "cat", 50, 50, 50),
    ];
    expect(event(results)).toMatchObject({ kind: "battle royal", date: "2026-01-08" });
    expect(event(results)).not.toHaveProperty("leader");
  });
});
