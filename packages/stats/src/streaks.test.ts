import { describe, expect, test } from "vitest";
import { streaks } from "./streaks";

describe("streaks", () => {
  test("counts runs of consecutive dates, in any order and with repeats", () => {
    const dates = [
      "2026-12-03",
      "2026-12-01",
      "2026-12-02",
      "2026-12-02",
      "2026-12-07",
      "2026-12-08",
    ];
    expect(streaks(dates, "2026-12-08")).toEqual({ current: 2, longest: 3 });
  });

  test("a run that ends the day before the latest date is still current", () => {
    expect(streaks(["2026-12-06", "2026-12-07"], "2026-12-08")).toEqual({ current: 2, longest: 2 });
  });

  test("a run that ends two days before is over", () => {
    expect(streaks(["2026-12-05", "2026-12-06"], "2026-12-08")).toEqual({ current: 0, longest: 2 });
  });

  test("runs cross month and year ends", () => {
    expect(streaks(["2025-12-31", "2026-01-01", "2026-03-01", "2026-02-28"], "2026-03-01")).toEqual(
      {
        current: 2,
        longest: 2,
      },
    );
  });

  test("no dates, no streak", () => {
    expect(streaks([], "2026-12-08")).toEqual({ current: 0, longest: 0 });
  });
});
