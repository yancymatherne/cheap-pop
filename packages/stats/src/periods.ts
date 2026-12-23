/**
 * Calendar periods, bucketed by puzzle date (research/03, Leaderboards). A week runs Monday to
 * Sunday and is keyed by its Monday, never by ISO week number, so a week spanning New Year is
 * one week. Puzzle dates are plain dates, so no time zone is involved.
 */
import { Temporal, formatDay, formatMonth, formatWeekday, showsYear } from "@cheap-pop/core";

export type Period = "day" | "week" | "month" | "all";

const day = (date: string) => Temporal.PlainDate.from(date);

/** The days of the week in the order weeks run, Monday first: "M" and "Monday". */
export const WEEKDAYS: readonly { letter: string; name: string }[] = Array.from(
  { length: 7 },
  (_, index) => {
    // Any Monday will do.
    const date = Temporal.PlainDate.from("2026-01-05").add({ days: index });
    return {
      letter: date.toLocaleString("en-US", { weekday: "narrow" }),
      name: date.toLocaleString("en-US", { weekday: "long" }),
    };
  },
);

/**
 * The latest puzzle date in the results: where the data ends, which the latest week and month
 * and current streaks are measured to. An empty string for no results.
 */
export const latestDate = (results: readonly { date: string }[]): string =>
  results.reduce((max, result) => (result.date > max ? result.date : max), "");

/** The earliest puzzle date in the results: where the data starts. An empty string for no results. */
export const earliestDate = (results: readonly { date: string }[]): string =>
  results.reduce((min, result) => (min === "" || result.date < min ? result.date : min), "");

/** The key of the period a puzzle date falls in: the day itself, a week's Monday, a month's first day. */
export function periodKey(period: Period, date: string): string {
  if (period === "all") return "all";
  if (period === "day") return date;
  const plain = day(date);
  if (period === "month") return plain.with({ day: 1 }).toString();
  // dayOfWeek is 1 on Monday.
  return plain.subtract({ days: plain.dayOfWeek - 1 }).toString();
}

/**
 * The Sunday a week ends on, from its key (its Monday), once the data goes past it: a weekly
 * badge counts a week only when it is over. Undefined for a week still going.
 */
export function weekEnded(week: string, latest: string): string | undefined {
  const sunday = day(week).add({ days: 6 }).toString();
  return sunday < latest ? sunday : undefined;
}

/**
 * A period's label from its key: "Sun, Dec 6", "Dec 7 – 13", "Dec 28 – Jan 3", "December 2026",
 * "All time". A day or week a year or more before `latest` shows its year (see `formatDay`).
 */
export function periodLabel(period: Period, key: string, latest: string): string {
  if (period === "all") return "All time";
  if (period === "day") return `${formatWeekday(key)}, ${formatDay(key, latest)}`;
  if (period === "month") return formatMonth(key, { long: true, year: true });
  const start = day(key);
  const end = start.add({ days: 6 }).toString();
  if (showsYear(end, latest)) return `${formatDay(key, latest)} – ${formatDay(end, latest)}`;
  const sameMonth = day(end).month === start.month;
  return `${formatDay(key, latest)} – ${sameMonth ? day(end).day : formatDay(end, latest)}`;
}

/**
 * The key of the period before the one keyed `key`: the day, week or month before.
 * All time has none.
 */
export function previousPeriod(period: Exclude<Period, "all">, key: string): string;
export function previousPeriod(period: Period, key: string): string | undefined;
export function previousPeriod(period: Period, key: string): string | undefined {
  return shift(period, key, -1);
}

/** The key of the period after the one keyed `key`, as `previousPeriod` goes back. */
export function nextPeriod(period: Exclude<Period, "all">, key: string): string;
export function nextPeriod(period: Period, key: string): string | undefined;
export function nextPeriod(period: Period, key: string): string | undefined {
  return shift(period, key, 1);
}

function shift(period: Period, key: string, by: 1 | -1): string | undefined {
  if (period === "all") return undefined;
  const length =
    period === "day" ? { days: by } : period === "week" ? { weeks: by } : { months: by };
  return day(key).add(length).toString();
}

/**
 * The last day of the period keyed `key` that the data reaches: its own last day, or `latest`
 * while it is still going. All time ends at `latest`.
 */
export function periodEnd(period: Period, key: string, latest: string): string {
  if (period === "all") return latest;
  const last =
    period === "day"
      ? key
      : day(key)
          .add(period === "week" ? { weeks: 1 } : { months: 1 })
          .subtract({ days: 1 })
          .toString();
  return last < latest ? last : latest;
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
