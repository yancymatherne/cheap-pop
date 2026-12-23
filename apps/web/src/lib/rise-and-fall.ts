import { Temporal, type GameId, type IsoDate, type Result } from "@cheap-pop/core";
import { earliestDate, periodKey } from "@cheap-pop/stats";

/** How many games get a color of their own in the chart; the rest share Other. */
export const NAMED_GAMES = 5;

/** A week's results, a day on average, by game. */
export interface WeekRates {
  /** The week's Monday, as `2026-12-14`. */
  week: IsoDate;
  /** Results a day, by game, with the games past {@link NAMED_GAMES} summed as `other`. */
  perDay: Record<string, number>;
}

/** Results by week, for the chart: the games with the most results, then the rest as Other. */
export interface WeeklyResults {
  /** The games named in the chart, most results first. */
  named: GameId[];
  /** Whether any other game has results, so the chart has an Other band. */
  other: boolean;
  weeks: WeekRates[];
}

/** The key Other's results go under in {@link WeekRates.perDay}. */
export const OTHER = "other";

/**
 * Each week's results a day by game, Monday to Sunday, from the week of the first result to the
 * latest day's. A day on average rather than a week's total, so the first and current weeks,
 * which are only partly covered, read the same as a full one: each is divided by the days it
 * covers.
 */
export function weeklyResults(results: readonly Result[], latest: IsoDate): WeeklyResults {
  const totals = new Map<GameId, number>();
  for (const result of results) totals.set(result.game, (totals.get(result.game) ?? 0) + 1);
  const named = [...totals]
    .toSorted(([a, one], [b, other]) => other - one || a.localeCompare(b))
    .slice(0, NAMED_GAMES)
    .map(([game]) => game);
  const first = earliestDate(results);
  if (first === "") return { named, other: false, weeks: [] };

  const counts = new Map<string, Map<string, number>>();
  for (const result of results) {
    const week = periodKey("week", result.date);
    const key = named.includes(result.game) ? result.game : OTHER;
    const byGame = counts.get(week) ?? new Map<string, number>();
    byGame.set(key, (byGame.get(key) ?? 0) + 1);
    counts.set(week, byGame);
  }

  const start = Temporal.PlainDate.from(first);
  const end = Temporal.PlainDate.from(latest);
  const weeks: WeekRates[] = [];
  for (
    let monday = Temporal.PlainDate.from(periodKey("week", first));
    Temporal.PlainDate.compare(monday, end) <= 0;
    monday = monday.add({ weeks: 1 })
  ) {
    const from = Temporal.PlainDate.compare(monday, start) < 0 ? start : monday;
    const sunday = monday.add({ days: 6 });
    const to = Temporal.PlainDate.compare(sunday, end) > 0 ? end : sunday;
    const days = from.until(to).days + 1;
    const byGame = counts.get(monday.toString()) ?? new Map<string, number>();
    const perDay: Record<string, number> = {};
    for (const key of [...named, OTHER]) perDay[key] = (byGame.get(key) ?? 0) / days;
    weeks.push({ week: monday.toString(), perDay });
  }
  return { named, other: totals.size > named.length, weeks };
}

/** A game's first and last result in the chat. */
export interface Lifespan {
  game: GameId;
  first: IsoDate;
  last: IsoDate;
}

/** Every game's first and last result, the earliest start first, then by name. */
export function lifespans(results: readonly Result[]): Lifespan[] {
  const spans = new Map<GameId, Lifespan>();
  for (const { game, date } of results) {
    const span = spans.get(game);
    if (!span) spans.set(game, { game, first: date, last: date });
    else {
      if (date < span.first) span.first = date;
      if (date > span.last) span.last = date;
    }
  }
  return [...spans.values()].toSorted(
    (a, b) => a.first.localeCompare(b.first) || a.game.localeCompare(b.game),
  );
}
