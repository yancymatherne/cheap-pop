import { describe, expect, test } from "vitest";
import { Temporal } from "@cheap-pop/core";
import { inferYear, isIsoDate, resolvePuzzle, type PuzzleIdentity } from "./puzzle";

const at = (iso: string) => Temporal.Instant.from(iso);

describe("numbered puzzles", () => {
  const wordle: PuzzleIdentity = { kind: "numbered", epoch: "2021-06-19" };
  const connections: PuzzleIdentity = { kind: "numbered", epoch: "2023-06-12", epochNumber: 1 };
  const posted = at("2026-12-08T15:00:00Z");

  test("the epoch is puzzle 0 by default", () => {
    expect(resolvePuzzle(wordle, { number: 0 }, posted)).toEqual({
      puzzle: "0",
      date: "2021-06-19",
    });
    expect(resolvePuzzle(wordle, { number: 1 }, posted)).toEqual({
      puzzle: "1",
      date: "2021-06-20",
    });
  });

  test("epochNumber says which puzzle the epoch is", () => {
    expect(resolvePuzzle(connections, { number: 1 }, posted)).toEqual({
      puzzle: "1",
      date: "2023-06-12",
    });
    expect(resolvePuzzle(connections, { number: 1275 }, posted)).toEqual({
      puzzle: "1275",
      date: "2026-12-07",
    });
  });

  test("counts days across leap years and month ends", () => {
    const daily: PuzzleIdentity = { kind: "numbered", epoch: "2024-02-28" };

    expect(resolvePuzzle(daily, { number: 1 }, posted)?.date).toBe("2024-02-29");
    expect(resolvePuzzle(daily, { number: 2 }, posted)?.date).toBe("2024-03-01");
    expect(resolvePuzzle(daily, { number: 366 }, posted)?.date).toBe("2025-02-28");
  });

  test("the date comes from the number, not from when it was posted", () => {
    const late = at("2026-12-25T03:00:00Z");

    expect(resolvePuzzle(connections, { number: 1275 }, late)?.date).toBe("2026-12-07");
  });

  test.each([
    ["a number before the first puzzle", { number: 0 }],
    ["a negative number", { number: -5 }],
    ["a fraction", { number: 12.5 }],
    ["not a number", { number: Number.NaN }],
    ["a date, for a numbered game", { month: 12, day: 7 }],
    ["a number whose date is past year 9999", { number: 3_000_000 }],
    ["a number too large for a date", { number: 1e12 }],
  ])("%s does not resolve", (_what, ref) => {
    expect(resolvePuzzle(connections, ref, posted)).toBeNull();
  });
});

describe("dated puzzles", () => {
  const dated: PuzzleIdentity = { kind: "dated" };

  test("a date with its year is used as written", () => {
    const resolved = resolvePuzzle(
      dated,
      { month: 12, day: 7, year: 2026 },
      at("2026-12-07T18:00:00Z"),
    );

    expect(resolved).toEqual({ puzzle: "2026-12-07", date: "2026-12-07" });
  });

  test("a written year wins even when the post is far from it", () => {
    const resolved = resolvePuzzle(
      dated,
      { month: 12, day: 7, year: 2025 },
      at("2026-12-07T18:00:00Z"),
    );

    expect(resolved?.date).toBe("2025-12-07");
  });

  test("a date without a year takes the year of the post", () => {
    expect(resolvePuzzle(dated, { month: 12, day: 7 }, at("2026-12-07T18:00:00Z"))?.date).toBe(
      "2026-12-07",
    );
    expect(resolvePuzzle(dated, { month: 9, day: 3 }, at("2026-09-04T02:00:00Z"))?.date).toBe(
      "2026-09-03",
    );
  });

  test("a number does not resolve for a dated game", () => {
    expect(resolvePuzzle(dated, { number: 12 }, at("2026-12-07T18:00:00Z"))).toBeNull();
  });

  test.each([
    ["February 30", { month: 2, day: 30 }],
    ["month 13", { month: 13, day: 1 }],
    ["day 0", { month: 5, day: 0 }],
    ["a fractional day", { month: 5, day: 1.5 }],
    ["February 29 in a year that has none", { month: 2, day: 29, year: 2027 }],
  ])("%s does not resolve", (_what, ref) => {
    expect(resolvePuzzle(dated, ref, at("2027-03-01T12:00:00Z"))).toBeNull();
  });
});

describe("a share that names no date", () => {
  const dated: PuzzleIdentity = { kind: "dated" };

  test("counts for the day it was posted, in the leaderboard's zone (Pacific)", () => {
    expect(resolvePuzzle(dated, { posted: true }, at("2026-10-19T18:00Z"))).toEqual({
      puzzle: "2026-10-19",
      date: "2026-10-19",
    });
    // 1am UTC on the 20th is still the evening of the 19th in Pacific time.
    expect(resolvePuzzle(dated, { posted: true }, at("2026-10-20T01:00Z"))?.date).toBe(
      "2026-10-19",
    );
  });

  test("does not resolve for a numbered game", () => {
    const numbered: PuzzleIdentity = { kind: "numbered", epoch: "2021-06-19" };

    expect(resolvePuzzle(numbered, { posted: true }, at("2026-10-19T18:00Z"))).toBeNull();
  });
});

describe("year inference around New Year", () => {
  test("Dec 31 puzzle posted on Dec 31", () => {
    expect(inferYear(12, 31, at("2026-12-31T20:00:00Z"))).toBe(2026);
  });

  test("Dec 31 puzzle posted after midnight on Jan 1 belongs to the old year", () => {
    expect(inferYear(12, 31, at("2027-01-01T00:20:00Z"))).toBe(2026);
  });

  test("Dec 31 puzzle posted the next morning belongs to the old year", () => {
    expect(inferYear(12, 31, at("2027-01-01T15:00:00Z"))).toBe(2026);
  });

  test("Jan 1 puzzle posted on Jan 1", () => {
    expect(inferYear(1, 1, at("2027-01-01T09:00:00Z"))).toBe(2027);
  });

  test("Jan 1 puzzle posted while the clock still says Dec 31 belongs to the new year", () => {
    // A player ahead of UTC plays the new day's puzzle before UTC midnight.
    expect(inferYear(1, 1, at("2026-12-31T16:30:00Z"))).toBe(2027);
  });

  test("a late December puzzle posted a week into January belongs to the old year", () => {
    expect(inferYear(12, 28, at("2027-01-04T10:00:00Z"))).toBe(2026);
  });

  test("an early January puzzle posted in late December belongs to the new year", () => {
    expect(inferYear(1, 2, at("2026-12-31T23:59:00Z"))).toBe(2027);
  });

  test("resolvePuzzle uses the inferred year", () => {
    const dated: PuzzleIdentity = { kind: "dated" };

    expect(resolvePuzzle(dated, { month: 12, day: 31 }, at("2027-01-01T00:20:00Z"))).toEqual({
      puzzle: "2026-12-31",
      date: "2026-12-31",
    });
    expect(resolvePuzzle(dated, { month: 1, day: 1 }, at("2026-12-31T16:30:00Z"))?.date).toBe(
      "2027-01-01",
    );
  });
});

describe("year inference and leap days", () => {
  test("Feb 29 in a leap year", () => {
    expect(inferYear(2, 29, at("2028-02-29T12:00:00Z"))).toBe(2028);
    expect(inferYear(2, 29, at("2028-03-01T01:00:00Z"))).toBe(2028);
  });

  test("Feb 29 posted nowhere near a leap day is not guessed", () => {
    expect(inferYear(2, 29, at("2027-03-01T12:00:00Z"))).toBeNull();
  });

  test("a date that never exists is not guessed", () => {
    expect(inferYear(2, 30, at("2028-02-29T12:00:00Z"))).toBeNull();
  });
});

describe("isIsoDate", () => {
  test.each(["2026-12-07", "2024-02-29", "2021-06-19"])("accepts %s", (value) => {
    expect(isIsoDate(value)).toBe(true);
  });

  test.each([
    "2026-02-30",
    "2027-02-29",
    "2026-13-01",
    "2026-1-7",
    "Dec 7th",
    "2026-12-07T00:00:00Z",
    "",
  ])("rejects %j", (value) => {
    expect(isIsoDate(value)).toBe(false);
  });
});
