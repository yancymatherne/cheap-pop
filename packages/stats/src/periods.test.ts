import { describe, expect, test } from "vitest";
import {
  inPeriod,
  earliestDate,
  latestDate,
  periodKey,
  periodLabel,
  nextPeriod,
  periodEnd,
  previousPeriod,
} from "./periods";

describe("periodKey", () => {
  test("a week is keyed by its Monday", () => {
    expect(periodKey("week", "2026-12-07")).toBe("2026-12-07"); // a Monday
    expect(periodKey("week", "2026-12-13")).toBe("2026-12-07"); // the Sunday after
    expect(periodKey("week", "2026-12-14")).toBe("2026-12-14");
  });

  test("a week spanning New Year is one week", () => {
    expect(periodKey("week", "2026-12-28")).toBe("2026-12-28");
    expect(periodKey("week", "2027-01-03")).toBe("2026-12-28");
  });

  test("a day is keyed by itself", () => {
    expect(periodKey("day", "2026-12-13")).toBe("2026-12-13");
  });

  test("a month is keyed by its first day; all time is one period", () => {
    expect(periodKey("month", "2026-12-31")).toBe("2026-12-01");
    expect(periodKey("all", "2026-12-31")).toBe("all");
  });
});

describe("periodLabel", () => {
  const LATEST = "2027-01-03";

  test("a week is labelled by its dates, with the month again only when it changes", () => {
    expect(periodLabel("week", "2026-12-07", LATEST)).toBe("Dec 7 – 13");
    expect(periodLabel("week", "2026-12-28", LATEST)).toBe("Dec 28 – Jan 3");
  });

  test("a day by weekday and date", () => {
    expect(periodLabel("day", "2026-12-06", LATEST)).toBe("Sun, Dec 6");
  });

  test("a day or week a year or more before the latest date shows its year", () => {
    expect(periodLabel("day", "2026-01-03", LATEST)).toBe("Sat, Jan 3, 2026");
    expect(periodLabel("day", "2026-01-04", LATEST)).toBe("Sun, Jan 4");
    expect(periodLabel("week", "2025-12-22", LATEST)).toBe("Dec 22, 2025 – Dec 28, 2025");
  });

  test("a month by name and year; all time as such", () => {
    expect(periodLabel("month", "2026-12-01", LATEST)).toBe("December 2026");
    expect(periodLabel("all", "all", LATEST)).toBe("All time");
  });
});

describe("inPeriod", () => {
  test("keeps the results in the same period, across New Year", () => {
    const results = ["2026-12-27", "2026-12-28", "2027-01-03", "2027-01-04"].map((date) => ({
      date,
    }));

    expect(inPeriod(results, "week", "2027-01-01").map((result) => result.date)).toEqual([
      "2026-12-28",
      "2027-01-03",
    ]);
  });
});

describe("latestDate", () => {
  test("is the latest puzzle date, or empty for no results", () => {
    expect(
      latestDate([{ date: "2026-12-08" }, { date: "2027-01-02" }, { date: "2026-12-31" }]),
    ).toBe("2027-01-02");
    expect(latestDate([])).toBe("");
  });
});

describe("earliestDate", () => {
  test("is the earliest puzzle date, or empty for no results", () => {
    expect(
      earliestDate([{ date: "2026-12-08" }, { date: "2025-03-02" }, { date: "2026-12-31" }]),
    ).toBe("2025-03-02");
    expect(earliestDate([])).toBe("");
  });
});

describe("previousPeriod", () => {
  test("is the day, week or month before, across New Year; all time has none", () => {
    expect(previousPeriod("day", "2027-01-01")).toBe("2026-12-31");
    expect(previousPeriod("week", "2027-01-04")).toBe("2026-12-28");
    expect(previousPeriod("month", "2027-01-01")).toBe("2026-12-01");
    expect(previousPeriod("month", "2026-03-01")).toBe("2026-02-01");
    expect(previousPeriod("all", "all")).toBeUndefined();
  });
});

describe("nextPeriod", () => {
  test("is the day, week or month after, across New Year; all time has none", () => {
    expect(nextPeriod("day", "2026-12-31")).toBe("2027-01-01");
    expect(nextPeriod("week", "2026-12-28")).toBe("2027-01-04");
    expect(nextPeriod("month", "2026-01-01")).toBe("2026-02-01");
    expect(nextPeriod("all", "all")).toBeUndefined();
  });
});

describe("periodEnd", () => {
  test("is the period's last day, or the latest date while it is still going", () => {
    expect(periodEnd("week", "2026-12-07", "2026-12-19")).toBe("2026-12-13");
    expect(periodEnd("week", "2026-12-14", "2026-12-19")).toBe("2026-12-19");
    expect(periodEnd("month", "2026-11-01", "2026-12-19")).toBe("2026-11-30");
    expect(periodEnd("month", "2026-12-01", "2026-12-19")).toBe("2026-12-19");
    expect(periodEnd("day", "2026-12-10", "2026-12-19")).toBe("2026-12-10");
    expect(periodEnd("all", "all", "2026-12-19")).toBe("2026-12-19");
  });
});
