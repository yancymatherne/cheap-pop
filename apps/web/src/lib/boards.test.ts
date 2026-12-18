import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { CATEGORIES, boardRows, change, formatRating, moved, places, sortRows } from "./boards";

const result = (player: string, puzzle: string, points: number): Result => ({
  date: puzzle,
  game: "wordle",
  puzzle,
  player,
  raw: "",
  points,
  solved: points > 0,
  perfect: points === 100,
});
const category = (id: string) => CATEGORIES.find((option) => option.id === id)!;

describe("boardRows", () => {
  test("gives everyone with a result their metrics and rating", () => {
    const rows = boardRows(
      [result("p_dave001", "2026-12-07", 90), result("p_mel0001", "2026-12-07", 60)],
      "2026-12-07",
    );
    expect(rows.map((row) => [row.player, row.totalPoints, row.headToHeadWins])).toEqual([
      ["p_dave001", 90, 1],
      ["p_mel0001", 60, 0],
    ]);
    expect(rows[0]!.rating).toBeGreaterThan(rows[1]!.rating);
  });
});

describe("places", () => {
  test("ranks best first on the category, ties sharing a place", () => {
    const rows = boardRows(
      [
        result("p_dave001", "2026-12-07", 90),
        result("p_mel0001", "2026-12-07", 90),
        result("p_mel0001", "2026-12-08", 50),
        result("p_sam0001", "2026-12-08", 40),
      ],
      "2026-12-08",
    );
    expect(Object.fromEntries(places(rows, category("points")))).toEqual({
      p_mel0001: 1,
      p_dave001: 2,
      p_sam0001: 3,
    });
    expect(Object.fromEntries(places(rows, category("played")))).toEqual({
      p_mel0001: 1,
      p_dave001: 2,
      p_sam0001: 2,
    });
  });
});

describe("sortRows", () => {
  const rows = boardRows(
    [
      result("p_dave001", "2026-12-07", 90),
      result("p_mel0001", "2026-12-07", 50),
      result("p_mel0001", "2026-12-08", 40),
      result("p_sam0001", "2026-12-08", 90),
    ],
    "2026-12-08",
  );
  const placed = new Map([
    ["p_dave001", 1],
    ["p_mel0001", 1],
    ["p_sam0001", 3],
  ]);
  const order = (direction: "best" | "worst") =>
    sortRows(rows, placed, direction).map((row) => row.player);

  test("orders by place, the most played first within a place", () => {
    expect(order("best")).toEqual(["p_mel0001", "p_dave001", "p_sam0001"]);
  });

  test("turns the places around for worst first, still the most played first", () => {
    expect(order("worst")).toEqual(["p_sam0001", "p_mel0001", "p_dave001"]);
  });
});

describe("change", () => {
  const [now] = boardRows([result("p_dave001", "2026-12-08", 100)], "2026-12-08");
  const [before] = boardRows(
    [result("p_dave001", "2026-12-01", 100), result("p_dave001", "2026-12-02", 0)],
    "2026-12-02",
  );

  test("reads an average's move since the period before", () => {
    expect(change(category("solved"), now!, before)).toEqual({ up: true, by: "50%" });
    expect(change(category("solved"), before!, now)).toEqual({ up: false, by: "50%" });
  });

  test("shows nothing for a total, a newcomer, or no move", () => {
    expect(change(category("points"), now!, before)).toBeUndefined();
    expect(change(category("solved"), now!, undefined)).toBeUndefined();
    expect(change(category("solved"), now!, now)).toBeUndefined();
  });
});

describe("moved", () => {
  test("says which way and by how much, as it reads", () => {
    expect(moved(7.43, formatRating)).toEqual({ up: true, by: "7.4" });
    expect(moved(-0.3, formatRating)).toEqual({ up: false, by: "0.3" });
  });

  test("is no move when it reads as none", () => {
    expect(moved(0, formatRating)).toBeUndefined();
    expect(moved(-0.03, formatRating)).toBeUndefined();
  });
});
