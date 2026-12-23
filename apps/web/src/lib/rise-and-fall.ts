import { Temporal, type GameId, type IsoDate, type Result } from "@cheap-pop/core";
import { earliestDate, periodKey } from "@cheap-pop/stats";

/** A week's results, a day on average: all games', and each game's. */
export interface WeekRates {
  /** The week's Monday, as `2026-12-14`. */
  week: IsoDate;
  /** All games' results a day. */
  total: number;
  /** Each game's results a day; a game with none that week is left out. */
  byGame: Partial<Record<GameId, number>>;
}

/**
 * Each week's results a day, Monday to Sunday, from the week of the first result to the latest
 * day's. A day on average rather than a week's total, so the first and current weeks, which are
 * only partly covered, read the same as a full one: each is divided by the days it covers.
 */
export function weeklyResults(results: readonly Result[], latest: IsoDate): WeekRates[] {
  const first = earliestDate(results);
  if (first === "") return [];

  const counts = new Map<string, Map<GameId, number>>();
  for (const result of results) {
    const week = periodKey("week", result.date);
    const byGame = counts.get(week) ?? new Map<GameId, number>();
    byGame.set(result.game, (byGame.get(result.game) ?? 0) + 1);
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
    const byGame: Partial<Record<GameId, number>> = {};
    let total = 0;
    for (const [game, count] of counts.get(monday.toString()) ?? []) {
      byGame[game] = count / days;
      total += count;
    }
    weeks.push({ week: monday.toString(), total: total / days, byGame });
  }
  return weeks;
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
