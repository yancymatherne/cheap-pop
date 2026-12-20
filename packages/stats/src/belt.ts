/**
 * The title belt, by the rules of ADR-008. Each day the champ meets every challenger who
 * shared at least 3 puzzles with them; a challenger who won more of those puzzles than the
 * champ takes the belt. Seven days without a result vacates it, and a vacant belt goes to
 * the first day with a clear day's best. Every result counts on its puzzle date, whenever it
 * was posted, so a late result can change the history.
 */
import { Temporal, compareText, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";

type Played = Pick<Result, "player" | "date" | "game" | "puzzle" | "points">;

/** Shared puzzles a title match needs. */
export const TITLE_MATCH_MINIMUM = 3;
/** Days in a row without a result that vacate the belt. */
export const DAYS_AWAY_TO_VACATE = 7;

/** One player holding the belt, from the day they took it. */
export interface Reign {
  player: PlayerId;
  /** The day they took the belt: the first day of the reign. */
  from: IsoDate;
  /** The last day they held it; absent while the reign goes on. */
  to?: IsoDate;
  /** Who took the belt from them; absent when it was vacated or the reign goes on. */
  lostTo?: PlayerId;
}

/** One day's points: each player's points on each puzzle they did, keyed by game and puzzle. */
export type PuzzleDay = Map<PlayerId, Map<string, number>>;

/** Results grouped by day, then player, then puzzle. */
export function puzzleDays(results: readonly Played[]): Map<IsoDate, PuzzleDay> {
  const days = new Map<IsoDate, PuzzleDay>();
  for (const result of results) {
    const day = days.get(result.date) ?? new Map<PlayerId, Map<string, number>>();
    const theirs = day.get(result.player) ?? new Map<string, number>();
    theirs.set(`${result.game}|${result.puzzle}`, result.points);
    days.set(result.date, day.set(result.player, theirs));
  }
  return days;
}

/** Puzzles won and lost by one player against another on one day, and the points margin. */
interface Match {
  won: number;
  lost: number;
  margin: number;
}

/** Sorts better first: more won minus lost, then the bigger margin. */
const better = (a: Match, b: Match) => b.won - b.lost - (a.won - a.lost) || b.margin - a.margin;
const same = (a: Match, b: Match) => better(a, b) === 0;

const daysBetween = (from: IsoDate, to: IsoDate) =>
  Temporal.PlainDate.from(from).until(Temporal.PlainDate.from(to)).days;
const dayBefore = (date: IsoDate) => Temporal.PlainDate.from(date).subtract({ days: 1 }).toString();

/** `one` against `other` on one day's puzzles, or nothing when they shared too few. */
function match(day: PuzzleDay, one: PlayerId, other: PlayerId) {
  const mine = day.get(one)!;
  const theirs = day.get(other)!;
  const result: Match = { won: 0, lost: 0, margin: 0 };
  let shared = 0;
  for (const [puzzle, points] of mine) {
    const against = theirs.get(puzzle);
    if (against === undefined) continue;
    shared += 1;
    if (points > against) result.won += 1;
    else if (points < against) result.lost += 1;
    result.margin += points - against;
  }
  return shared >= TITLE_MATCH_MINIMUM ? result : undefined;
}

/** The one player clearly best of `ranked`, best first, or nothing on a tie at the top. */
function clearBest(ranked: readonly (readonly [PlayerId, Match])[]): PlayerId | undefined {
  const [first, second] = ranked;
  return first && (!second || !same(first[1], second[1])) ? first[0] : undefined;
}

/**
 * The day's best: most puzzles won minus lost against everyone, then the margin. Only a
 * player with at least one match can be it, so one game never outranks a lost match; a
 * player alone on the day is it.
 */
function daysBest(day: PuzzleDay): PlayerId | undefined {
  const players = [...day.keys()];
  if (players.length === 1) return players[0];
  const totals = players.flatMap((player) => {
    const total: Match = { won: 0, lost: 0, margin: 0 };
    let matches = 0;
    for (const other of players) {
      const one = other === player ? undefined : match(day, player, other);
      if (!one) continue;
      matches += 1;
      total.won += one.won;
      total.lost += one.lost;
      total.margin += one.margin;
    }
    return matches > 0 ? [[player, total] as const] : [];
  });
  return clearBest(totals.toSorted((a, b) => better(a[1], b[1])));
}

/**
 * Every reign, oldest first. The last one goes on unless it has a `to`; then the belt is
 * vacant. Before the first day with a clear day's best there is no champion.
 */
export function titleHistory(results: readonly Played[]): Reign[] {
  const days = puzzleDays(results);

  const reigns: Reign[] = [];
  let lastPlayed: IsoDate | undefined;
  for (const date of [...days.keys()].toSorted(compareText)) {
    const day = days.get(date)!;
    const reign = reigns.at(-1);
    const champion = reign && reign.to === undefined ? reign : undefined;

    if (champion) {
      // Days in a row the champ has been without a result, today included if they have none.
      const present = day.has(champion.player);
      const away = daysBetween(lastPlayed!, date) - (present ? 1 : 0);
      if (away >= DAYS_AWAY_TO_VACATE) {
        // Vacated on the seventh day away; the champ held it through the day before.
        champion.to = dayBefore(
          Temporal.PlainDate.from(lastPlayed!).add({ days: DAYS_AWAY_TO_VACATE }).toString(),
        );
      } else if (!present) continue;
    }
    if (!champion || champion.to !== undefined) {
      const best = daysBest(day);
      if (best) {
        reigns.push({ player: best, from: date });
        lastPlayed = date;
      }
      continue;
    }

    lastPlayed = date;
    const matches = [...day.keys()]
      .filter((player) => player !== champion.player)
      .flatMap((player) => {
        const one = match(day, player, champion.player);
        return one ? [[player, one] as const] : [];
      });
    const winners = matches
      .filter(([, one]) => one.won > one.lost)
      .toSorted((a, b) => better(a[1], b[1]));
    const challenger = clearBest(winners);
    if (challenger) {
      champion.to = dayBefore(date);
      champion.lostTo = challenger;
      reigns.push({ player: challenger, from: date });
    }
  }
  return reigns;
}

/** A reign's length in days, counting a reign that goes on up to `latest`. */
export const reignDays = (reign: Reign, latest: IsoDate): number =>
  daysBetween(reign.from, reign.to ?? latest) + 1;

/** The champion now, or nothing while the belt is vacant or not yet won. */
export function currentReign(reigns: readonly Reign[]): Reign | undefined {
  const last = reigns.at(-1);
  return last && last.to === undefined ? last : undefined;
}

/** A player's time with the belt: how many reigns, and how many days in all. */
export interface ChampionTime {
  reigns: number;
  days: number;
}

/** One player's reigns and total days as champion. */
export function championTime(
  reigns: readonly Reign[],
  player: PlayerId,
  latest: IsoDate,
): ChampionTime {
  const theirs = reigns.filter((reign) => reign.player === player);
  return {
    reigns: theirs.length,
    days: theirs.reduce((total, reign) => total + reignDays(reign, latest), 0),
  };
}
