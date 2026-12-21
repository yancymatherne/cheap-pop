import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { RECENT_DAYS, periodDays, rivalry, rivalryPuzzles } from "./rivalry";

const result = (player: string, date: string, points: number, game = "wordle"): Result => ({
  date,
  game,
  puzzle: date,
  player,
  raw: `${points}`,
  points,
  solved: points > 0,
  perfect: points === 100,
});

/** Ann's and Ben's points on one day's puzzle of `game`. */
const met = (date: string, ann: number, ben: number, game = "wordle") => [
  result("ann", date, ann, game),
  result("ben", date, ben, game),
];

const results = [
  // Ann wins three days in a row, Ben the fourth, then a tie; Cat's result is no one's business.
  ...met("2026-12-01", 90, 80),
  ...met("2026-12-02", 70, 69.5),
  ...met("2026-12-03", 60, 50, "strands"),
  ...met("2026-12-04", 40, 41),
  ...met("2026-12-05", 50, 50),
  result("cat", "2026-12-05", 99),
  // Ben alone on the 6th: no meeting.
  result("ben", "2026-12-06", 70),
];
const recent = periodDays("all", "all", "2026-12-06");
const ann = rivalry(results, "ann", "ben", recent);

describe("rivalry", () => {
  test("the record and each game, with how often each played it, from the first player's side", () => {
    expect(ann.record).toEqual({ won: 3, lost: 1, tied: 1 });
    expect(ann.games).toEqual([
      { game: "wordle", won: 2, lost: 1, tied: 1, played: [4, 5] },
      { game: "strands", won: 1, lost: 0, tied: 0, played: [1, 1] },
    ]);
  });

  test("the last 14 days end on the latest, with no tally on a day they did not meet", () => {
    expect(ann.days).toHaveLength(RECENT_DAYS);
    expect(ann.days.at(-1)).toEqual({ date: "2026-12-06" });
    expect(ann.days.at(-2)).toEqual({ date: "2026-12-05", won: 0, lost: 0, tied: 1 });
  });

  test("best runs count days won outright in a row; a loss or an even day ends one", () => {
    expect(ann.runs).toEqual([
      { days: 3, from: "2026-12-01", to: "2026-12-03" },
      { days: 1, from: "2026-12-04", to: "2026-12-04" },
    ]);
  });

  test("closest races are the narrowest wins, never a tie", () => {
    expect(ann.closest.map((race) => [race.winner.player, race.winner.date, race.margin])).toEqual([
      ["ann", "2026-12-02", 0.5],
      ["ben", "2026-12-04", 1],
      ["ann", "2026-12-01", 10],
    ]);
  });

  test("from the other side, everything flips", () => {
    const ben = rivalry(results, "ben", "ann", recent);
    expect(ben.record).toEqual({ won: 1, lost: 3, tied: 1 });
    expect(ben.runs[1]).toEqual(ann.runs[0]);
  });
});

describe("periodDays", () => {
  test("a day alone, a week or month to its end or to the latest, all time the last 14", () => {
    expect(periodDays("day", "2026-12-03", "2026-12-06")).toEqual(["2026-12-03"]);
    // Dec 7 2026 is a Monday; the data ends on the Wednesday.
    expect(periodDays("week", "2026-12-07", "2026-12-09")).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
    ]);
    expect(periodDays("week", "2026-11-30", "2026-12-09")).toHaveLength(7);
    expect(periodDays("month", "2026-11-01", "2026-12-09")).toHaveLength(30);
    expect(periodDays("all", "all", "2026-12-09").at(0)).toBe("2026-11-26");
  });
});

describe("rivalryPuzzles", () => {
  test("each puzzle either did, with each one's result or none", () => {
    const day = results.filter(({ date }) => date >= "2026-12-05");
    expect(
      rivalryPuzzles(day, "ann", "ben").map(({ puzzle, results: [mine, theirs] }) => [
        puzzle,
        mine?.raw,
        theirs?.raw,
      ]),
    ).toEqual([
      ["2026-12-05", "50", "50"],
      ["2026-12-06", undefined, "70"],
    ]);
  });
});
