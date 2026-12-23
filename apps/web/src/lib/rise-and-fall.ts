import { Temporal, type GameId, type IsoDate, type Result } from "@cheap-pop/core";

/** How many games get a color of their own in the chart; the rest share Other. */
export const NAMED_GAMES = 5;

/** A month's results for one game, or for Other, a day on average. */
export interface MonthRates {
  /** The month, as `2026-12`. */
  month: string;
  /** Results a day, by game, with the games past {@link NAMED_GAMES} summed as `other`. */
  perDay: Record<string, number>;
}

/** Results by month, for the chart: the games with the most results, then the rest as Other. */
export interface MonthlyResults {
  /** The games named in the chart, most results first. */
  named: GameId[];
  /** Whether any other game has results, so the chart has an Other band. */
  other: boolean;
  months: MonthRates[];
}

/** The key Other's results go under in {@link MonthRates.perDay}. */
export const OTHER = "other";

/**
 * Each month's results a day by game, from the month of the first result to the latest day's.
 * A day on average rather than a total, so the first and current months, which are only partly
 * covered, read the same as a full one: each is divided by the days it covers.
 */
export function monthlyResults(results: readonly Result[], latest: IsoDate): MonthlyResults {
  const totals = new Map<GameId, number>();
  for (const result of results) totals.set(result.game, (totals.get(result.game) ?? 0) + 1);
  const named = [...totals]
    .toSorted(([a, one], [b, other]) => other - one || a.localeCompare(b))
    .slice(0, NAMED_GAMES)
    .map(([game]) => game);
  const first = results.reduce<IsoDate | undefined>(
    (earliest, result) =>
      earliest === undefined || result.date < earliest ? result.date : earliest,
    undefined,
  );
  if (first === undefined) return { named, other: false, months: [] };

  const counts = new Map<string, Map<string, number>>();
  for (const result of results) {
    const month = result.date.slice(0, 7);
    const key = named.includes(result.game) ? result.game : OTHER;
    const byGame = counts.get(month) ?? new Map<string, number>();
    byGame.set(key, (byGame.get(key) ?? 0) + 1);
    counts.set(month, byGame);
  }

  const start = Temporal.PlainDate.from(first);
  const end = Temporal.PlainDate.from(latest);
  const months: MonthRates[] = [];
  for (
    let month = start.toPlainYearMonth();
    Temporal.PlainYearMonth.compare(month, end.toPlainYearMonth()) <= 0;
    month = month.add({ months: 1 })
  ) {
    const from =
      Temporal.PlainDate.compare(month.toPlainDate({ day: 1 }), start) < 0 ? start.day : 1;
    const to = month.equals(end.toPlainYearMonth()) ? end.day : month.daysInMonth;
    const days = to - from + 1;
    const byGame = counts.get(month.toString()) ?? new Map<string, number>();
    const perDay: Record<string, number> = {};
    for (const key of [...named, OTHER]) perDay[key] = (byGame.get(key) ?? 0) / days;
    months.push({ month: month.toString(), perDay });
  }
  return { named, other: totals.size > named.length, months };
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
