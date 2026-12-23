import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { dayLeaders } from "./day-leaders";

const result = (player: string, puzzle: string, points: number): Result => ({
  date: "2026-12-22",
  game: "connections",
  puzzle,
  player,
  raw: "",
  points,
  solved: true,
  perfect: points === 100,
});

describe("dayLeaders", () => {
  test("leads by puzzles won, not by one strong result", () => {
    const day = [
      result("p_ann", "1", 80),
      result("p_ben", "1", 60),
      result("p_ann", "2", 90),
      result("p_ben", "2", 70),
      result("p_cat", "3", 100),
    ];
    expect(dayLeaders(day)).toEqual({ players: ["p_ann"], won: 2 });
  });

  test("a tie counts ½, and players level on the most share the lead", () => {
    const day = [
      result("p_ann", "1", 80),
      result("p_ben", "1", 60),
      result("p_ann", "2", 50),
      result("p_ben", "2", 70),
      result("p_ann", "3", 40),
      result("p_ben", "3", 40),
    ];
    expect(dayLeaders(day)).toEqual({ players: ["p_ann", "p_ben"], won: 1.5 });
  });

  test("nobody leads until two players share a puzzle", () => {
    expect(dayLeaders([result("p_ann", "1", 80), result("p_ben", "2", 60)])).toBeUndefined();
    expect(dayLeaders([])).toBeUndefined();
  });
});
