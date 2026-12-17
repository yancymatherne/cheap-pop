import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { bestGames, profileWeek, ratingTrend, rivals } from "./profile";

const result = (player: string, date: string, points: number, game = "wordle"): Result => ({
  date,
  game,
  puzzle: date,
  player,
  raw: "",
  points,
  solved: points > 0,
  perfect: points === 100,
});

// 2026-12-07 is a Monday: the latest week runs Dec 7 to 13, the one before Nov 30 to Dec 6.
const results = [
  result("p_dave001", "2026-12-05", 60),
  result("p_dave001", "2026-12-06", 70),
  result("p_dave001", "2026-12-07", 100),
  result("p_dave001", "2026-12-08", 90, "strands"),
  result("p_mel0001", "2026-12-07", 80),
  result("p_mel0001", "2026-12-08", 95, "strands"),
];

describe("profileWeek", () => {
  test("rates the latest week and compares it with the week before", () => {
    const week = profileWeek(results, "p_dave001", "2026-12-08");
    expect(week.played).toBe(2);
    expect(week.games).toBe(2);
    expect(week.averagePoints).toBe(95);
    expect(week.currentStreak).toBe(4);
    expect(week.change).toBeGreaterThan(0);
  });

  test("has no change when the week before has no results", () => {
    expect(profileWeek(results, "p_mel0001", "2026-12-08").change).toBeUndefined();
  });
});

describe("ratingTrend", () => {
  test("gives each week's rating for the player and the group, oldest first", () => {
    const trend = ratingTrend(results, "p_mel0001", "2026-12-08", 2);
    expect(trend.map((week) => week.week)).toEqual(["2026-11-30", "2026-12-07"]);
    expect(trend[0]!.player).toBeUndefined();
    expect(trend[0]!.group).toBeDefined();
    expect(trend[1]!.player).toBeDefined();
  });
});

describe("rivals", () => {
  test("gives the player's records from their side", () => {
    expect(rivals(results, "p_mel0001")).toEqual([
      { player: "p_mel0001", opponent: "p_dave001", wins: 1, losses: 1, ties: 0 },
    ]);
  });
});

describe("bestGames", () => {
  test("places the player in each game they played, best place then most points first", () => {
    expect(bestGames(results, "p_mel0001")).toEqual([
      { game: "strands", averagePoints: 95, place: 1, of: 2 },
      { game: "wordle", averagePoints: 80, place: 1, of: 2 },
    ]);
  });
});
