import type { Player, Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { leaderboard } from "./leaderboard";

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

  test("ties go to whoever played more, then by name", () => {
    const table = leaderboard(
      [result("b", 1, 70), result("c", 1, 70), result("a", 1, 70), result("a", 2, 70)],
      [player("a"), player("b"), player("c")],
    );

    expect(table.map((row) => row.player.id)).toEqual(["a", "b", "c"]);
  });

  test("a merged player's results count for the player they were merged into", () => {
    const table = leaderboard(
      [result("old", 1, 50), result("new", 2, 100)],
      [player("new"), player("old", { mergedInto: "new" })],
    );

    expect(table).toHaveLength(1);
    expect(table[0]).toMatchObject({ player: { id: "new" }, played: 2, average: 75 });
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
});
