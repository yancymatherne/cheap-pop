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
