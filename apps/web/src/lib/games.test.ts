import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { formatDay, resultCounts } from "./games";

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

describe("formatDay", () => {
  test("shows the puzzle date as written, whatever the visitor's zone", () => {
    expect(formatDay("2026-12-08")).toBe("Dec 8");
    expect(formatDay("2027-01-01")).toBe("Jan 1");
  });
});
