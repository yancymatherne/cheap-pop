import { Temporal, type IsoDate, type Result, count } from "@cheap-pop/core";
import { WEEKDAYS, averagePoints, periodKey, puzzlerRating, type Period } from "@cheap-pop/stats";
import { formatRating } from "./boards";

/** How far back the calendars and the rating trend look: the last 15 weeks, Monday to the latest day. */
export const RECENT_WEEKS = 15;

/** What group activity shows of some results, from one day or several (research/03). */
export interface Measure {
  id: string;
  /** The switch's name. */
  name: string;
  /** What it shows, under the switch. */
  about: string;
  /** The value of results from `days` days with results. */
  of: (results: readonly Result[], days: number) => number;
  /** One value as words: "18 results". */
  describe: (value: number) => string;
}

/** Average points per result, also the player page's activity measure. */
export const POINTS_MEASURE: Measure = {
  id: "points",
  name: "Avg points",
  about: "Average points per result: easy days and hard days.",
  of: (results) => averagePoints(results),
  describe: (value) => `${Math.round(value)} average points`,
};

/** The measures to choose from, the first the default. */
export const MEASURES: readonly [Measure, ...Measure[]] = [
  {
    id: "results",
    name: "Results",
    about: "Results per puzzle date, and the average per weekday.",
    of: (results, days) => results.length / days,
    describe: (value) => count(value, "result", 1),
  },
  POINTS_MEASURE,
  {
    id: "rating",
    name: "Rating",
    about: "The group's Puzzler Rating, from all its results on the day.",
    of: (results) => puzzlerRating(results)?.rating ?? 0,
    describe: (value) => `rating ${formatRating(value)}`,
  },
];

/** The measure of each puzzle date's results. */
export const perDay = (results: readonly Result[], measure: Measure): Map<IsoDate, number> =>
  new Map(
    [...Map.groupBy(results, (result) => result.date)].map(([date, own]) => [
      date,
      measure.of(own, 1),
    ]),
  );

/**
 * The measure of each weekday's results, Monday first, over the days with results: a day
 * nobody posted a score is more likely a gap in the export. `undefined` for a weekday with none.
 */
export function perWeekday(results: readonly Result[], measure: Measure): (number | undefined)[] {
  const byWeekday = Map.groupBy(
    Map.groupBy(results, (result) => result.date),
    ([date]) => Temporal.PlainDate.from(date).dayOfWeek - 1,
  );
  return WEEKDAYS.map((_, weekday) => {
    const days = byWeekday.get(weekday);
    return days
      ? measure.of(
          days.flatMap(([, own]) => own),
          days.length,
        )
      : undefined;
  });
}

/**
 * Which weekdays, Monday first, the period has reached by `latest`: Monday to Wednesday on a
 * Wednesday's week, the one day for a day, all seven once a month or all time spans a week.
 */
export function coveredWeekdays(period: Period, latest: IsoDate): boolean[] {
  const key = periodKey(period, latest);
  const last = Temporal.PlainDate.from(latest);
  const covered = new Set(
    WEEKDAYS.map((_, back) => last.subtract({ days: back }))
      .filter((date) => periodKey(period, date.toString()) === key)
      .map((date) => date.dayOfWeek - 1),
  );
  return WEEKDAYS.map((_, weekday) => covered.has(weekday));
}
