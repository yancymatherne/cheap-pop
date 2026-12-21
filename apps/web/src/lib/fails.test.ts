import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { groupFails, worstOffenders } from "./fails";

const result = (
  player: string,
  game: string,
  puzzle: string,
  solved: boolean,
  points = 0,
): Result => ({
  date: `2026-12-${puzzle.padStart(2, "0")}`,
  game,
  puzzle,
  player,
  raw: solved ? "solved" : "not solved",
  points,
  solved,
  perfect: false,
});

describe("groupFails", () => {
  const results = [
    // Beat both who played it.
    result("p_dave001", "connections", "1", false, 14),
    result("p_mel0001", "connections", "1", false, 29),
    // One of two solved it.
    result("p_dave001", "connections", "2", false),
    result("p_mel0001", "connections", "2", true, 80),
    // Only one played it: a fail, not a group fail.
    result("p_dave001", "tightrope", "3", false),
    // Beat all three, later.
    result("p_dave001", "tightrope", "4", false),
    result("p_mel0001", "tightrope", "4", false),
    result("p_sam0001", "tightrope", "4", false),
  ];

  test("puzzles two or more played and none solved, newest first", () => {
    expect(groupFails(results).map((fail) => [fail.game, fail.puzzle])).toEqual([
      ["tightrope", "4"],
      ["connections", "1"],
    ]);
  });

  test("each fail's results, the most points first", () => {
    const connections = groupFails(results).find((fail) => fail.game === "connections");
    expect(connections?.results.map((one) => one.player)).toEqual(["p_mel0001", "p_dave001"]);
  });

  test("worst offenders: the game with the most, or every game tied for it", () => {
    const fails = groupFails(results);
    expect(worstOffenders(fails)).toEqual({ games: ["tightrope", "connections"], fails: 1 });
    const twice = groupFails([
      ...results,
      result("p_dave001", "tightrope", "5", false),
      result("p_mel0001", "tightrope", "5", false),
    ]);
    expect(worstOffenders(twice)).toEqual({ games: ["tightrope"], fails: 2 });
    expect(worstOffenders([])).toEqual({ games: [], fails: 0 });
  });
});
