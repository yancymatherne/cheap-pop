/**
 * The one way Cheap Pop handles dates and times (ADR-006): Temporal, imported from here.
 *
 * `temporal-polyfill` hands back the browser's own Temporal where there is one (Node 26,
 * Chrome 144, Firefox 139, Safari 27.3) and its own implementation elsewhere, such as an
 * iPhone not yet on iOS 27.3. A puzzle date is a `Temporal.PlainDate`: a calendar day with
 * no time zone, so no arithmetic ever has to pretend it is UTC midnight.
 */
import { Temporal } from "temporal-polyfill";

import { LEADERBOARD_TIME_ZONE, type IsoDate } from "./facts";

export { Temporal };

/** The day a moment falls on in the leaderboard's zone, as `YYYY-MM-DD`. */
export const dayOf = (moment: Temporal.Instant | string): IsoDate =>
  Temporal.Instant.from(moment).toZonedDateTimeISO(LEADERBOARD_TIME_ZONE).toPlainDate().toString();

/**
 * Whether a short date shows its year: once it is a year or more before `latest`, the newest
 * date in the data, or when `previous`, the date before it on an axis, is in another year.
 * Within a year of `latest` a month and day can only mean one date, so recent dates stay short.
 */
export function showsYear(date: IsoDate, latest: IsoDate, previous?: IsoDate): boolean {
  const plain = Temporal.PlainDate.from(date);
  const yearAgo = Temporal.PlainDate.from(latest).subtract({ years: 1 });
  return (
    Temporal.PlainDate.compare(plain, yearAgo) <= 0 ||
    (previous !== undefined && Temporal.PlainDate.from(previous).year !== plain.year)
  );
}

/**
 * A puzzle date as a short day: "Oct 9", or "Oct 9, 2025" once the year is needed (see
 * above). Every short date on the site goes through here or {@link formatMonth}.
 *
 * @param latest - The newest date in the data, not the visitor's today, so a page reads the
 *   same whenever it is opened.
 * @param previous - On an axis, the date before this one, so the year shows where it changes.
 */
export function formatDay(date: IsoDate, latest: IsoDate, previous?: IsoDate): string {
  const plain = Temporal.PlainDate.from(date);
  return plain.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    ...(showsYear(date, latest, previous) && { year: "numeric" }),
  });
}

/** A date's weekday, short: "Sun". */
export const formatWeekday = (date: IsoDate): string =>
  Temporal.PlainDate.from(date).toLocaleString("en-US", { weekday: "short" });

/**
 * A date's month: "Oct", "October", or with its year, "Oct 2025" or "December 2026".
 * An axis shows the year on the first month of a new year.
 */
export function formatMonth(
  date: IsoDate,
  { year = false, long = false }: { year?: boolean; long?: boolean } = {},
): string {
  return Temporal.PlainDate.from(date).toLocaleString("en-US", {
    month: long ? "long" : "short",
    ...(year && { year: "numeric" }),
  });
}
