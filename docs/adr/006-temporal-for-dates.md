# ADR-006: Temporal for every date, through a polyfill

- **Status:** Accepted
- **Date:** 2026-12-15
- **Issue:** [#122](https://github.com/yancymatherne/cheap-pop/issues/122)

## Context

Seven files did date arithmetic their own way. Ingest used Temporal, because Node 26 has it and message times need IANA zones and daylight saving. Everything else used `Date`, treating each puzzle date as UTC midnight so that adding days or formatting would not drift: puzzle numbers, streaks, periods and day labels. Research/04 had said browser code should stick to that plain UTC arithmetic, because browsers lacked Temporal. M4's screens add calendars and more periods, so this was the moment to pick one way.

A puzzle date is a calendar day with no time or zone, which is exactly `Temporal.PlainDate`. Chrome has shipped Temporal since 144 and Firefox since 139, but Safari only since 27.3, released on December 14, 2026. Most of the group reads the site on iPhones, and many will be on older iOS for months.

## Decision

All date and time code uses Temporal, imported from `@cheap-pop/core`. Core re-exports it from [`temporal-polyfill`](https://github.com/fullcalendar/temporal-polyfill), whose default export is the platform's own Temporal where there is one and its own implementation otherwise. It never replaces the global. Core also has `dayOf`, which gives the day a moment falls on in the leaderboard's zone.

Puzzle dates stay `YYYY-MM-DD` strings in the data and in function signatures. Code turns them into a `PlainDate` only to do arithmetic or formatting. Message times are `Temporal.Instant`.

The `Date` global is banned by lint (`no-restricted-globals`), and ingest no longer has the ESNext lib, so the global Temporal is not typed there either. Every file has to import Temporal from core.

## Alternatives considered

- **Native Temporal only.** No dependency, but the site would break on every iPhone older than iOS 27.3.
- **date-fns.** It is well known and tree-shakes, but it works on `Date`, so puzzle dates would still be moments pretending to be days. Ingest would keep Temporal for zones, which leaves two ways, not one.
- **Keep `Date` with UTC midnight.** It works today, but each new screen has to remember the convention, and it gives no zone support.
- **`@js-temporal/polyfill`.** It is the proposal champions' reference polyfill, but it is larger and still at 0.5. `temporal-polyfill` is at 1.0 and passes nearly all of test262.

## Consequences

- One type for a puzzle date, with real day, week and month arithmetic. A week's Monday is `subtract({ days: dayOfWeek - 1 })`, not a millisecond calculation.
- The site carries about 15 KB (gzipped) of polyfill code, even on browsers that never use it.
- On five years of dates, the polyfill and native Temporal give the same weeks, months, day counts and labels. The site renders the same text with native Temporal removed.
- Tests build moments with `Temporal.Instant.from(...)`, not `new Date(...)`.

## Revisit when

Safari 27.3 or later is on nearly every phone in the group. Then the import can become the native global, and the polyfill can be dropped.
