import type { Player, Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import {
  bestGames,
  finisher,
  gameAverages,
  gameScores,
  profileWeek,
  ratingTrend,
  rivals,
} from "./profile";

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

const player = (id: string): Player => ({
  id,
  name: id,
  slugs: [id],
  initials: "X",
  color: "#0072b2",
});
const players = ["p_dave001", "p_mel0001"].map(player);

describe("bestGames", () => {
  test("places the player in each game they played, best place then most points first", () => {
    expect(bestGames(results, "p_mel0001", players)).toEqual([
      { game: "strands", averagePoints: 95, place: 1, of: 2 },
      { game: "wordle", averagePoints: 80, place: 1, of: 2 },
    ]);
  });
});

/** A Connections result: its mistakes and the points they earned. */
const connections = (who: string, day: number, mistakes: number, points: number): Result => ({
  ...result(who, `2026-12-0${day}`, points, "connections"),
  solved: mistakes < 4,
  meta: { mistakes },
});

test("bestGames places a player as the game's page does, on the game's own score", () => {
  // Connections ranks on mistakes, fewest first. Dave averages fewer (0.75 to Mel's 1), though
  // Mel, despite a fail, has more points (85.75 to 85): Mel is 2nd, as on the Connections page.
  const games = [
    ...[0, 0, 0, 4].map((mistakes, day) =>
      connections("p_mel0001", day + 1, mistakes, mistakes < 4 ? 100 : 43),
    ),
    ...[1, 1, 1, 0].map((mistakes, day) =>
      connections("p_dave001", day + 1, mistakes, mistakes === 0 ? 100 : 80),
    ),
  ];

  expect(bestGames(games, "p_dave001", players)[0]).toMatchObject({ place: 1, of: 2 });
  expect(bestGames(games, "p_mel0001", players)[0]).toMatchObject({ place: 2, of: 2 });
});

test("finisher: the game with the largest share of head-to-heads won, at least 10", () => {
  // Over 12 days Dave wins 9 Wordles and 10 Strands against Mel, and all 3 Minis: too few.
  const games: Result[] = [];
  for (let i = 0; i < 12; i++) {
    const date = `2026-11-${String(i + 1).padStart(2, "0")}`;
    games.push(result("p_dave001", date, i < 9 ? 90 : 10), result("p_mel0001", date, 50));
    games.push(
      result("p_dave001", date, i < 10 ? 90 : 10, "strands"),
      result("p_mel0001", date, 50, "strands"),
    );
    if (i < 3)
      games.push(result("p_dave001", date, 90, "mini"), result("p_mel0001", date, 50, "mini"));
  }
  expect(finisher(games, "p_dave001")).toEqual({ game: "strands", won: 10, of: 12 });
  // Nine days in, no game has 10 head-to-heads.
  expect(
    finisher(
      games.filter((one) => one.date < "2026-11-10"),
      "p_dave001",
    ),
  ).toBeUndefined();
});

/** `n` results of one game for `who`, each worth `points`, on days in a row. */
const many = (who: string, game: string, n: number, points: number) =>
  Array.from({ length: n }, (_, index) =>
    result(who, `2026-11-${String(index + 1).padStart(2, "0")}`, points, game),
  );

describe("gameAverages", () => {
  test("each game's average for the player beside everyone else's, in order, with no minimum", () => {
    const played = [
      ...many("p_dave001", "wordle", 3, 40),
      result("p_mel0001", "2026-12-01", 80, "wordle"),
      ...many("p_dave001", "strands", 2, 60),
      result("p_mel0001", "2026-12-01", 100, "mini"),
      result("p_mel0001", "2026-12-01", 50, "connections"),
    ];
    expect(gameAverages(played, "p_mel0001", ["strands", "wordle", "mini"])).toEqual([
      { game: "strands", playerAverage: undefined, playerResultCount: 0, othersAverage: 60 },
      { game: "wordle", playerAverage: 80, playerResultCount: 1, othersAverage: 40 },
      // Played by Mel alone: nobody else to compare with.
      { game: "mini", playerAverage: 100, playerResultCount: 1, othersAverage: undefined },
    ]);
  });
});

describe("gameScores", () => {
  const dave = results.filter((r) => r.player === "p_dave001");
  const scores = gameScores(dave, (game) => game);

  test("sums each game up, most results first", () => {
    expect(scores.map((game) => [game.game, game.results.length])).toEqual([
      ["wordle", 3],
      ["strands", 1],
    ]);
    expect(scores[0]?.averagePoints).toBeCloseTo((60 + 70 + 100) / 3);
    expect(scores[0]?.solved).toBe(3);
  });

  test("keeps each game's results newest first, and its best", () => {
    expect(scores[0]?.results.map((r) => r.date)).toEqual([
      "2026-12-07",
      "2026-12-06",
      "2026-12-05",
    ]);
    expect(scores[0]?.best.points).toBe(100);
  });
});
