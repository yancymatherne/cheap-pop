/**
 * Streaks: runs of consecutive puzzle dates.
 *
 * A player's overall streak counts dates with any result; a game's streak counts dates
 * with a result in that game, which is the same function on that game's results.
 */

import { Temporal, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";

/** A `YYYY-MM-DD` date as a day count, so consecutive dates differ by exactly 1. */
const dayNumber = (date: string): number => Temporal.PlainDate.from(date).since("1970-01-01").days;

/** A player's streaks, in days. */
export interface Streaks {
  /** The run reaching the latest date, or the day before; 0 when there is none. */
  current: number;
  longest: number;
}

/**
 * The current and longest runs of consecutive dates.
 *
 * A run is still current when it reaches `latest` or the day before, so an export taken
 * before everyone has played the day's puzzles does not end everyone's streak.
 *
 * @param dates - Puzzle dates, as `YYYY-MM-DD`, in any order and with repeats.
 * @param latest - The newest date in the data as a whole, not just in `dates`.
 */
export function streaks(dates: Iterable<string>, latest: string): Streaks {
  const days = [...new Set(dates)].map(dayNumber).toSorted((a, b) => a - b);
  let longest = 0;
  let run = 0;
  days.forEach((day, index) => {
    run = index > 0 && day - (days[index - 1] ?? Number.NaN) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  });
  const last = days.at(-1);
  const current = last !== undefined && dayNumber(latest) - last <= 1 ? run : 0;
  return { current, longest };
}

/** One day of a player's streak: how many days in a row they have a result, up to `date`. */
export interface StreakDay {
  player: PlayerId;
  date: IsoDate;
  days: number;
}

/**
 * Every player's streak on every day they have a result, in date order per player. A
 * day's length only counts that day and the ones before, so badges and records built on
 * it are dated by the data up to that day.
 */
export function streakDays(results: readonly Pick<Result, "player" | "date">[]): StreakDay[] {
  const dates = new Map<PlayerId, Set<IsoDate>>();
  for (const result of results) {
    dates.set(result.player, (dates.get(result.player) ?? new Set()).add(result.date));
  }
  return [...dates].flatMap(([player, played]) => {
    let days = 0;
    let previous: number | undefined;
    return [...played].toSorted().map((date) => {
      const day = dayNumber(date);
      days = previous !== undefined && day - previous === 1 ? days + 1 : 1;
      previous = day;
      return { player, date, days };
    });
  });
}
