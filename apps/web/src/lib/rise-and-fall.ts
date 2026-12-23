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

/** Days in a row a game was played: one day when `from` and `to` are the same. */
export interface PlayedRun {
  from: IsoDate;
  to: IsoDate;
}

/** A game's life in the chat: its first and last result, and the runs of days it was played. */
export interface Lifespan {
  game: GameId;
  first: IsoDate;
  last: IsoDate;
  /** Each run of days in a row with a result, oldest first: the gaps between are days without. */
  runs: PlayedRun[];
}

/** Every game's lifespan, the earliest start first, then by name. */
export function lifespans(results: readonly Result[]): Lifespan[] {
  const days = new Map<GameId, Set<IsoDate>>();
  for (const { game, date } of results) {
    const played = days.get(game) ?? new Set<IsoDate>();
    played.add(date);
    days.set(game, played);
  }
  return [...days]
    .map(([game, played]): Lifespan => {
      const runs: PlayedRun[] = [];
      for (const date of [...played].toSorted()) {
        const run = runs.at(-1);
        const next = run && Temporal.PlainDate.from(run.to).add({ days: 1 }).toString();
        if (run && next === date) run.to = date;
        else runs.push({ from: date, to: date });
      }
      return { game, first: runs[0]?.from ?? "", last: runs.at(-1)?.to ?? "", runs };
    })
    .toSorted((a, b) => a.first.localeCompare(b.first) || a.game.localeCompare(b.game));
}
