import type { Player, Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { leaderboard, type Scale } from "./leaderboard";

const player = (id: string, extra: Partial<Player> = {}): Player => ({
  id,
  name: id.toUpperCase(),
  slugs: [id],
  initials: id.slice(0, 1).toUpperCase(),
  color: "#0072b2",
  ...extra,
});
const result = (who: string, day: number, points: number): Result => ({
  date: `2026-12-0${day}`,
  game: "geosports",
  puzzle: `2026-12-0${day}`,
  player: who,
  raw: `${points * 10} / 1,000`,
  points,
  solved: true,
  perfect: false,
});

// A result with a guess count, or a fail with none.
const withGuesses = (who: string, day: number, attempts?: number): Result => ({
  ...result(who, day, 50),
  ...(attempts === undefined ? { solved: false } : { attempts }),
});

describe("leaderboard", () => {
  test("ranks by average points, best first", () => {
    const table = leaderboard(
      [result("a", 1, 60), result("a", 2, 80), result("b", 1, 90), result("c", 1, 50)],
      [player("a"), player("b"), player("c")],
    );

    expect(table.map((row) => [row.player.id, row.played, row.average])).toEqual([
      ["b", 1, 90],
      ["a", 2, 70],
      ["c", 1, 50],
    ]);
  });

  test("keeps each player's best result", () => {
    const [row] = leaderboard(
      [result("a", 1, 60), result("a", 2, 80), result("a", 3, 70)],
      [player("a")],
    );

    expect(row?.best.raw).toBe("800 / 1,000");
  });

  test("tied averages share a place, listed by who played more, then by name", () => {
    const table = leaderboard(
      [
        result("b", 1, 70),
        result("c", 1, 70),
        result("a", 1, 70),
        result("a", 2, 70),
        result("d", 1, 60),
      ],
      [player("a"), player("b"), player("c"), player("d")],
    );

    expect(table.map((row) => [row.player.id, row.place])).toEqual([
      ["a", 1],
      ["b", 1],
      ["c", 1],
      ["d", 4],
    ]);
  });

  test("players without results are not listed, and unknown players are skipped", () => {
    const table = leaderboard(
      [result("ghost", 1, 99), result("a", 1, 10)],
      [player("a"), player("b")],
    );

    expect(table.map((row) => row.player.id)).toEqual(["a"]);
  });

  test("nothing in, nothing out", () => {
    expect(leaderboard([], [player("a")])).toEqual([]);
  });

  test("ranks on a game's own scale, lower is better, skipping results without a value", () => {
    // A fail has no guess count: it counts as played but not in the average.
    const guesses: Scale = { of: (r) => r.attempts, better: "lower" };
    const table = leaderboard(
      [
        withGuesses("a", 1, 4),
        withGuesses("a", 2, 3),
        withGuesses("b", 1, 5),
        withGuesses("b", 2),
        withGuesses("c", 1),
      ],
      [player("a"), player("b"), player("c")],
      guesses,
    );

    expect(table.map((row) => [row.player.id, row.played, row.average, row.best.attempts])).toEqual(
      [
        ["a", 2, 3.5, 3],
        ["b", 2, 5, 5],
        ["c", 1, undefined, undefined],
      ],
    );
  });
});
