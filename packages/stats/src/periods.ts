/**
 * Calendar periods, bucketed by puzzle date (research/03, Leaderboards). A week runs Monday to
 * Sunday and is keyed by its Monday, never by ISO week number, so a week spanning New Year is
 * one week. Puzzle dates are plain dates, so no time zone is involved.
 */

export type Period = "week" | "month" | "all";

const DAY = 86_400_000;
const at = (date: string) => new Date(`${date}T00:00:00Z`);
const iso = (time: Date) => time.toISOString().slice(0, 10);
const short = (time: Date, withMonth: boolean) =>
  time.toLocaleDateString("en-US", {
    ...(withMonth && { month: "short" }),
    day: "numeric",
    timeZone: "UTC",
  });

/**
 * The latest puzzle date in the results: where the data ends, which the latest week and month
 * and current streaks are measured to. An empty string for no results.
 */
export const latestDate = (results: readonly { date: string }[]): string =>
  results.reduce((max, result) => (result.date > max ? result.date : max), "");

/** The key of the period a puzzle date falls in: a week's Monday, a month's first day. */
export function periodKey(period: Period, date: string): string {
  if (period === "all") return "all";
  if (period === "month") return `${date.slice(0, 7)}-01`;
  const day = at(date);
  // getUTCDay is 0 on Sunday; days since Monday.
  const sinceMonday = (day.getUTCDay() + 6) % 7;
  return iso(new Date(day.getTime() - sinceMonday * DAY));
}

/** A period's label from its key: "Dec 28 – Jan 3", "December 2026", "All time". */
export function periodLabel(period: Period, key: string): string {
  if (period === "all") return "All time";
  const start = at(key);
  if (period === "month") {
    return start.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  }
  const end = new Date(start.getTime() + 6 * DAY);
  return `${short(start, true)} – ${short(end, end.getUTCMonth() !== start.getUTCMonth())}`;
}

/**
 * The key of the period before the one keyed `key`: the week before, the month before.
 * All time has none.
 */
export function previousPeriod(period: Period, key: string): string | undefined {
  if (period === "all") return undefined;
  if (period === "week") return iso(new Date(at(key).getTime() - 7 * DAY));
  const start = at(key);
  start.setUTCMonth(start.getUTCMonth() - 1);
  return iso(start);
}

/** The results in the same period as `date`, such as the latest week. */
export function inPeriod<T extends { date: string }>(
  results: readonly T[],
  period: Period,
  date: string,
): T[] {
  const key = periodKey(period, date);
  return results.filter((result) => periodKey(period, result.date) === key);
}
