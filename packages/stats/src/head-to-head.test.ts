import { describe, expect, test } from "vitest";
import { headToHead } from "./head-to-head";

const result = (player: string, points: number, puzzle = "2026-12-07", game = "geosports") => ({
  game,
  puzzle,
  player,
  points,
});

describe("headToHead", () => {
  test("every pair on the same puzzle is one matchup, more points winning", () => {
    expect(headToHead([result("p_c", 60), result("p_a", 80), result("p_b", 70)])).toEqual([
      { player: "p_a", opponent: "p_b", wins: 1, losses: 0, ties: 0 },
      { player: "p_b", opponent: "p_a", wins: 0, losses: 1, ties: 0 },
      { player: "p_a", opponent: "p_c", wins: 1, losses: 0, ties: 0 },
      { player: "p_c", opponent: "p_a", wins: 0, losses: 1, ties: 0 },
      { player: "p_b", opponent: "p_c", wins: 1, losses: 0, ties: 0 },
      { player: "p_c", opponent: "p_b", wins: 0, losses: 1, ties: 0 },
    ]);
  });

  test("equal points are a tie, and matchups add up over puzzles", () => {
    expect(
      headToHead([
        result("p_a", 75, "2026-12-07"),
        result("p_b", 75, "2026-12-07"),
        result("p_a", 50, "2026-12-08"),
        result("p_b", 90, "2026-12-08"),
        result("p_a", 90, "2026-12-09"),
        result("p_b", 50, "2026-12-09"),
      ]),
    ).toEqual([
      { player: "p_a", opponent: "p_b", wins: 1, losses: 1, ties: 1 },
      { player: "p_b", opponent: "p_a", wins: 1, losses: 1, ties: 1 },
    ]);
  });

  test("a puzzle one player played makes no matchup", () => {
    expect(headToHead([result("p_a", 80), result("p_b", 70, "2026-12-08")])).toEqual([]);
  });

  test("the same puzzle date in two games is two puzzles", () => {
    expect(headToHead([result("p_a", 80), result("p_b", 70, "2026-12-07", "maptap")])).toEqual([]);
  });
});
