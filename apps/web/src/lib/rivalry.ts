import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { periodKey, puzzlerRating, type Period } from "@cheap-pop/stats";

/** Days shown one by one over all time, ending on the latest. */
export const RECENT_DAYS = 14;

/** Closest races shown. */
export const CLOSEST = 3;

/** Won, lost and tied, from the first player's side. */
export interface Tally {
  won: number;
  lost: number;
  tied: number;
}

/** One of the days shown: the puzzles both did that day, or no tally when they shared none. */
export interface RivalryDay extends Partial<Tally> {
  date: IsoDate;
}

/** A game either played: their head-to-head on it, and how many results each posted. */
export interface RivalryGame extends Tally {
  game: GameId;
  /** The first player's results in the game, then the second's. */
  played: [number, number];
}

/** A run of days in a row that one player won: days they shared a puzzle, each won outright. */
export interface Run {
  days: number;
  from: IsoDate;
  to: IsoDate;
}

/** A puzzle both did, won by the smallest margin in points. */
export interface Race {
  winner: Result;
  loser: Result;
  /** The winner's points minus the loser's. */
  margin: number;
}

/** A week both played, with each one's Puzzler Rating over their own results that week. */
export interface RatingRace {
  /** The week's Monday. */
  week: IsoDate;
  /** The first player's rating, then the second's. */
  ratings: [number, number];
}

/** Two players' head-to-head in full, over the results given (research/05, the Rivalry mockup). */
export interface Rivalry {
  /** Every puzzle both did. */
  record: Tally;
  /** The days asked for, in the order asked. */
  days: RivalryDay[];
  /** Each game either played, most shared puzzles first, then most results. */
  games: RivalryGame[];
  /** Each player's longest run of days won, if they have one. */
  runs: [Run | undefined, Run | undefined];
  /** The narrowest wins, closest first. */
  closest: Race[];
  /** The week whose two ratings were closest without being equal. */
  closestWeek?: RatingRace;
}

/** One puzzle either player did, with each one's result. */
export interface RivalryPuzzle {
  game: GameId;
  puzzle: string;
  /** The first player's result, then the second's: undefined for one who did not post it. */
  results: [Result | undefined, Result | undefined];
}

const empty = (): Tally => ({ won: 0, lost: 0, tied: 0 });

const shared = (tally: Tally) => tally.won + tally.lost + tally.tied;

const played = (game: RivalryGame) => game.played[0] + game.played[1];

/** Adds one puzzle to a tally: more points wins (as `headToHead` counts it). */
function count(tally: Tally, mine: number, theirs: number) {
  if (mine > theirs) tally.won++;
  else if (mine < theirs) tally.lost++;
  else tally.tied++;
}

/** A puzzle's key, unique across games. */
const puzzleKey = (result: Result) => `${result.game}|${result.puzzle}`;

/**
 * The days a period shows one by one: a day alone; a week or month from its start to its end, or
 * to the latest date while it is still going; and all time, the last 14 days.
 */
export function periodDays(period: Period, key: string, latest: IsoDate): IsoDate[] {
  if (period === "day") return [key];
  const end = Temporal.PlainDate.from(latest);
  let date =
    period === "all" ? end.subtract({ days: RECENT_DAYS - 1 }) : Temporal.PlainDate.from(key);
  const days: IsoDate[] = [];
  while (Temporal.PlainDate.compare(date, end) <= 0 && periodKey(period, date.toString()) === key) {
    days.push(date.toString());
    date = date.add({ days: 1 });
  }
  return days;
}

/**
 * `one` against `other` on every puzzle both did in `results`, from `one`'s side: pass a
 * period's results for that period.
 *
 * @param dates - The days to show one by one (see `periodDays`).
 */
export function rivalry(
  results: readonly Result[],
  one: PlayerId,
  other: PlayerId,
  dates: readonly IsoDate[],
): Rivalry {
  // Each puzzle's result from the first player, to meet the other's.
  const mine = new Map<string, Result>();
  for (const result of results) {
    if (result.player === one) mine.set(puzzleKey(result), result);
  }
  const record = empty();
  const games = new Map<GameId, RivalryGame>();
  const byDay = new Map<IsoDate, Tally>();
  const races: Race[] = [];
  const weeks = new Map<IsoDate, [Result[], Result[]]>();
  for (const result of results) {
    if (result.player !== one && result.player !== other) continue;
    const side = result.player === one ? 0 : 1;
    const week = periodKey("week", result.date);
    const both = weeks.get(week) ?? [[], []];
    both[side].push(result);
    weeks.set(week, both);
    let game = games.get(result.game);
    if (!game) {
      game = { game: result.game, won: 0, lost: 0, tied: 0, played: [0, 0] };
      games.set(result.game, game);
    }
    game.played[side]++;

    const own = side === 1 && mine.get(puzzleKey(result));
    if (!own) continue;
    count(record, own.points, result.points);
    count(game, own.points, result.points);
    const day = byDay.get(own.date) ?? empty();
    count(day, own.points, result.points);
    byDay.set(own.date, day);
    if (own.points !== result.points) {
      const [winner, loser] = own.points > result.points ? [own, result] : [result, own];
      races.push({ winner, loser, margin: winner.points - loser.points });
    }
  }

  // Runs: the days they shared a puzzle, in order; a day not won outright ends one.
  const runs: [Run | undefined, Run | undefined] = [undefined, undefined];
  let current: { side: 0 | 1; run: Run } | undefined;
  for (const [date, { won, lost }] of [...byDay].toSorted(([a], [b]) => a.localeCompare(b))) {
    const side = won > lost ? 0 : lost > won ? 1 : undefined;
    if (side === undefined) {
      current = undefined;
      continue;
    }
    if (current?.side === side) {
      current.run.days++;
      current.run.to = date;
    } else {
      current = { side, run: { days: 1, from: date, to: date } };
    }
    // The longer run, or the earlier one on a tie.
    if (current.run.days > (runs[side]?.days ?? 0)) runs[side] = current.run;
  }

  let closestWeek: RatingRace | undefined;
  let closestGap = Infinity;
  for (const [week, [own, theirs]] of weeks) {
    const a = puzzlerRating(own)?.rating;
    const b = puzzlerRating(theirs)?.rating;
    if (a === undefined || b === undefined || a === b) continue;
    if (Math.abs(a - b) < closestGap) {
      closestGap = Math.abs(a - b);
      closestWeek = { week, ratings: [a, b] };
    }
  }

  return {
    record,
    days: dates.map((date) => ({ date, ...byDay.get(date) })),
    games: [...games.values()].toSorted((a, b) => shared(b) - shared(a) || played(b) - played(a)),
    runs,
    closest: races.toSorted((a, b) => a.margin - b.margin).slice(0, CLOSEST),
    ...(closestWeek && { closestWeek }),
  };
}

/** Every puzzle either player did in `results` (such as one day's), in the results' order. */
export function rivalryPuzzles(
  results: readonly Result[],
  one: PlayerId,
  other: PlayerId,
): RivalryPuzzle[] {
  const puzzles = new Map<string, RivalryPuzzle>();
  for (const result of results) {
    if (result.player !== one && result.player !== other) continue;
    const key = puzzleKey(result);
    let puzzle = puzzles.get(key);
    if (!puzzle) {
      puzzle = { game: result.game, puzzle: result.puzzle, results: [undefined, undefined] };
      puzzles.set(key, puzzle);
    }
    puzzle.results[result.player === one ? 0 : 1] = result;
  }
  return [...puzzles.values()];
}
