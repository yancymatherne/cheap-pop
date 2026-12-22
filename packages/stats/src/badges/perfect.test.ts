import type { Facts, Result } from "@cheap-pop/core";
import { games } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import { perfectIn } from "./perfect";

const perfectBadges = games.map(perfectIn);

const result = (game: string, date: string, perfect: boolean): Result => ({
  date,
  game,
  puzzle: date,
  player: "p_ann",
  raw: "",
  points: perfect ? 100 : 50,
  solved: true,
  perfect,
});
const factsOf = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

describe("perfectIn", () => {
  test("gives each game its own", () => {
    expect(perfectBadges.map((badge) => badge.id)).toEqual(
      games.map((game) => `perfect-${game.id}`),
    );
    expect(perfectBadges.find((badge) => badge.id === "perfect-the-loop")?.name).toBe(
      "Perfect in The Loop",
    );
  });

  test("counts only that game's perfect results, with tiers at the 1st and 10th", () => {
    const perfectConnections = perfectBadges.find((badge) => badge.id === "perfect-connections");
    const days = Array.from({ length: 10 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`);
    const results = [
      result("connections", "2026-11-30", false),
      result("the-loop", "2026-11-30", true),
      ...days.map((day) => result("connections", day, true)),
    ];
    expect(perfectConnections?.evaluate(factsOf(results))).toEqual([
      { player: "p_ann", earnedOn: "2026-12-01", tier: 1, detail: "First perfect" },
      { player: "p_ann", earnedOn: "2026-12-10", tier: 2, detail: "10 perfects" },
    ]);
  });
});
