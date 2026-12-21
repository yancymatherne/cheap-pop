import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { latestPuzzle, mostPlayed, puzzleNumber, puzzleResults, resultCounts } from "./games";

const result = (game: string): Result => ({
  date: "2026-12-08",
  game,
  puzzle: "2026-12-08",
  player: "p_dave01",
  raw: "800 / 1,000",
  points: 80,
  solved: true,
  perfect: false,
});

describe("resultCounts", () => {
  test("counts each game's results and leaves out games with none", () => {
    const counts = resultCounts([result("geosports"), result("geohistory"), result("geosports")]);

    expect([...counts]).toEqual([
      ["geosports", 2],
      ["geohistory", 1],
    ]);
  });
});

const played = (player: string, puzzle: string, date: string, points: number): Result => ({
  ...result("connections"),
  player,
  puzzle,
  date,
  points,
});

describe("latestPuzzle", () => {
  test("lists who posted the latest puzzle, most points first, then everyone else", () => {
    const latest = latestPuzzle([
      played("p_dave01", "1275", "2026-12-07", 100),
      played("p_mel001", "1276", "2026-12-08", 60),
      played("p_sam001", "1275", "2026-12-07", 50),
      played("p_dave01", "1276", "2026-12-08", 90),
    ]);
    expect(latest?.puzzle).toBe("1276");
    expect(latest?.date).toBe("2026-12-08");
    expect(latest?.rows.map((row) => [row.player, row.result?.points])).toEqual([
      ["p_dave01", 90],
      ["p_mel001", 60],
      ["p_sam001", undefined],
    ]);
  });

  test("has none without results", () => {
    expect(latestPuzzle([])).toBeUndefined();
  });
});

describe("puzzleResults", () => {
  test("lists any puzzle's results, and nothing for a puzzle nobody posted", () => {
    const results = [
      played("p_dave01", "1275", "2026-12-07", 100),
      played("p_mel001", "1276", "2026-12-08", 60),
    ];
    expect(puzzleResults(results, "1275")?.rows.map((row) => row.player)).toEqual([
      "p_dave01",
      "p_mel001",
    ]);
    expect(puzzleResults(results, "1274")).toBeUndefined();
  });
});

describe("puzzleNumber", () => {
  test("numbers a numbered puzzle, and not a daily one", () => {
    expect(puzzleNumber("1276")).toBe("#1,276");
    expect(puzzleNumber("2026-12-08")).toBeUndefined();
  });
});

describe("mostPlayed", () => {
  test("the games with the most results, most first, then by ID, up to the limit", () => {
    const posted = ["b", "a", "c", "c", "d"].map(result);
    expect(mostPlayed(posted, 3)).toEqual(["c", "a", "b"]);
  });
});
