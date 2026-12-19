import { describe, expect, test } from "vitest";
import { formatDay, formatMonth, formatWeekday, showsYear } from "./dates";

describe("formatDay", () => {
  const LATEST = "2027-01-03";

  test("shows the puzzle date as written, whatever the zone it runs in", () => {
    expect(formatDay("2026-12-08", "2026-12-08")).toBe("Dec 8");
    expect(formatDay("2027-01-01", "2027-01-01")).toBe("Jan 1");
  });

  test("a date within a year of the latest date is short", () => {
    expect(formatDay("2026-10-09", LATEST)).toBe("Oct 9");
    expect(formatDay("2026-01-04", LATEST)).toBe("Jan 4");
  });

  test("a date a year or more before the latest date shows its year", () => {
    expect(formatDay("2026-01-03", LATEST)).toBe("Jan 3, 2026");
    expect(formatDay("2025-09-16", LATEST)).toBe("Sep 16, 2025");
  });

  test("on an axis, the year shows where it changes from the date before", () => {
    expect(formatDay("2027-01-01", LATEST, "2026-12-28")).toBe("Jan 1, 2027");
    expect(formatDay("2026-12-28", LATEST, "2026-12-21")).toBe("Dec 28");
  });

  test("showsYear is the same rule", () => {
    expect(showsYear("2026-01-03", LATEST)).toBe(true);
    expect(showsYear("2026-01-04", LATEST)).toBe(false);
  });
});

test("formatMonth and formatWeekday", () => {
  expect(formatMonth("2026-10-09")).toBe("Oct");
  expect(formatMonth("2027-01-04", { year: true })).toBe("Jan 2027");
  expect(formatMonth("2026-12-01", { long: true, year: true })).toBe("December 2026");
  expect(formatWeekday("2026-12-06")).toBe("Sun");
});
