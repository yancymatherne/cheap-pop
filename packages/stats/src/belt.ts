/**
 * The title belt, by the rules of ADR-008. Each day the champ meets every challenger who
 * shared at least 3 puzzles with them; a challenger who won more of those puzzles than the
 * champ takes the belt. Seven days without a result vacates it, and a vacant belt goes to
 * the first day with a clear day's best. Every result counts on its puzzle date, whenever it
 * was posted, so a late result can change the history.
 */
import { Temporal, compareText, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { latestDate } from "./periods";
import { perResults } from "./per-results";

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

/** Results grouped by day, then player, then puzzle. Shared: never change it. */
export const puzzleDays = perResults(
  (results: readonly Played[]): ReadonlyMap<IsoDate, PuzzleDay> => {
    const days = new Map<IsoDate, PuzzleDay>();
    for (const result of results) {
      const day = days.get(result.date) ?? new Map<PlayerId, Map<string, number>>();
      const theirs = day.get(result.player) ?? new Map<string, number>();
      theirs.set(`${result.game}|${result.puzzle}`, result.points);
      days.set(result.date, day.set(result.player, theirs));
    }
    return days;
  },
);

/** Puzzles won and lost by one player against another on one day, and the points margin. */
export interface Match {
  won: number;
  lost: number;
  margin: number;
  shared: number;
}

/** Sorts better first: more won minus lost, then the bigger margin. */
type Tally = Pick<Match, "won" | "lost" | "margin">;
const better = (a: Tally, b: Tally) => b.won - b.lost - (a.won - a.lost) || b.margin - a.margin;
const same = (a: Tally, b: Tally) => better(a, b) === 0;

const daysBetween = (from: IsoDate, to: IsoDate) =>
  Temporal.PlainDate.from(from).until(Temporal.PlainDate.from(to)).days;
const dayBefore = (date: IsoDate) => Temporal.PlainDate.from(date).subtract({ days: 1 }).toString();

/** `one` against `other` on one day's puzzles, or nothing when they shared too few. */
export function match(day: PuzzleDay, one: PlayerId, other: PlayerId) {
  const mine = day.get(one);
  const theirs = day.get(other);
  if (!mine || !theirs) return undefined;
  const result: Match = { won: 0, lost: 0, margin: 0, shared: 0 };
  for (const [puzzle, points] of mine) {
    const against = theirs.get(puzzle);
    if (against === undefined) continue;
    result.shared += 1;
    if (points > against) result.won += 1;
    else if (points < against) result.lost += 1;
    result.margin += points - against;
  }
  return result.shared >= TITLE_MATCH_MINIMUM ? result : undefined;
}

const byPlayer = (one: Standing) => one.player;

/** The one player clearly first of `ranked`, named by `who`, or nothing on a tie at the top. */
function clearFirst<T extends Tally>(
  ranked: readonly T[],
  who: (one: T) => PlayerId,
): PlayerId | undefined {
  const [first, second] = ranked;
  return first && (!second || !same(first, second)) ? who(first) : undefined;
}

/**
 * The day's best: most puzzles won minus lost against everyone, then the margin. Only a
 * player with at least one match can be it, so one game never outranks a lost match; a
 * player alone on the day is it.
 */
function daysBest(day: PuzzleDay, standings = dayStandings(day)): PlayerId | undefined {
  if (day.size === 1) return [...day.keys()][0];
  return clearFirst(standings, byPlayer);
}

/** One match on a day, from `player`'s side. */
export interface DayMatch extends Match {
  player: PlayerId;
  opponent: PlayerId;
}

/** Every match on a day, from both sides: each player against each opponent they shared 3 with. */
function dayMatches(day: PuzzleDay): DayMatch[] {
  const players = [...day.keys()];
  return players.flatMap((player) =>
    players.flatMap((opponent) => {
      const one = opponent === player ? undefined : match(day, player, opponent);
      return one ? [{ player, opponent, ...one }] : [];
    }),
  );
}

/** Each player with at least one match on the day, their totals against everyone, best first. */
function dayStandings(day: PuzzleDay, matches = dayMatches(day)): Standing[] {
  const standings = new Map<PlayerId, Standing>();
  for (const one of matches) {
    const standing = standings.get(one.player) ?? {
      player: one.player,
      won: 0,
      lost: 0,
      margin: 0,
      opponents: 0,
      puzzles: day.get(one.player)?.size ?? 0,
    };
    standing.opponents += 1;
    standing.won += one.won;
    standing.lost += one.lost;
    standing.margin += one.margin;
    standings.set(one.player, standing);
  }
  return [...standings.values()].toSorted(better);
}

/** One day's standings: who posted, how each player with a match did, and the day's best. */
export interface DayStandings {
  date: IsoDate;
  /** Everyone with a result that day. */
  players: PlayerId[];
  /** Every match, from both sides. */
  matches: DayMatch[];
  /** Each player with a match, best first. */
  standings: Standing[];
  best?: PlayerId;
  /** The one player clearly second, behind a day's best who had a match. */
  runnerUp?: PlayerId;
  /** The one player clearly last of the standings, when at least two have one. */
  last?: PlayerId;
}

/** Every day's standings, oldest first. Shared: never change them. */
export const standingsByDay = perResults((results: readonly Played[]): readonly DayStandings[] => {
  const days: DayStandings[] = [];
  for (const [date, day] of puzzleDays(results)) {
    const matches = dayMatches(day);
    const standings = dayStandings(day, matches);
    const one: DayStandings = { date, players: [...day.keys()], matches, standings };
    const best = daysBest(day, standings);
    if (best) one.best = best;
    const runnerUp =
      best === standings[0]?.player ? clearFirst(standings.slice(1), byPlayer) : undefined;
    if (runnerUp) one.runnerUp = runnerUp;
    const last = standings.length > 1 ? clearFirst(standings.toReversed(), byPlayer) : undefined;
    if (last) one.last = last;
    days.push(one);
  }
  return days.toSorted((a, b) => compareText(a.date, b.date));
});

/**
 * Every reign, oldest first. The last one goes on unless it has a `to`; then the belt is
 * vacant. Before the first day with a clear day's best there is no champion. Shared: never
 * change it.
 */
export const titleHistory = (results: readonly Played[]): readonly Reign[] =>
  walkBelt(results).reigns;

/**
 * Every day the champion going into it posted a result, with their title matches, oldest
 * first. Shared: never change it.
 */
export const titleDefenses = (results: readonly Played[]): readonly TitleDefense[] =>
  walkBelt(results).defenses;

/** The belt day by day: every reign, and every day the champion defended it. */
const walkBelt = perResults((results: readonly Played[]) => {
  const days = puzzleDays(results);

  const reigns: Reign[] = [];
  const defenses: TitleDefense[] = [];
  let lastPlayed: IsoDate | undefined;
  for (const { date, best } of standingsByDay(results)) {
    const day = days.get(date);
    if (!day) continue;
    const reign = reigns.at(-1);
    const champion = reign && reign.to === undefined ? reign : undefined;

    if (champion) {
      // Days in a row the champ has been without a result, today included if they have none.
      const present = day.has(champion.player);
      // Counted from the champ's last result, or from the day they took the belt.
      const since = lastPlayed ?? champion.from;
      const away = daysBetween(since, date) - (present ? 1 : 0);
      if (away >= DAYS_AWAY_TO_VACATE) {
        // Vacated on the seventh day away; the champ held it through the day before.
        champion.to = dayBefore(
          Temporal.PlainDate.from(since).add({ days: DAYS_AWAY_TO_VACATE }).toString(),
        );
      } else if (!present) continue;
    }
    if (!champion || champion.to !== undefined) {
      if (best) {
        reigns.push({ player: best, from: date });
        lastPlayed = date;
      }
      continue;
    }

    lastPlayed = date;
    const matches = titleMatches(day, champion.player);
    defenses.push({
      kind: "title defense",
      date,
      champion: champion.player,
      posted: true,
      matches,
    });
    const winners = matches.filter((one) => one.won > one.lost).toSorted(better);
    const challenger = clearFirst(winners, (one) => one.challenger);
    if (challenger) {
      champion.to = dayBefore(date);
      champion.lostTo = challenger;
      reigns.push({ player: challenger, from: date });
    }
  }
  return { reigns, defenses };
});

/** The champ against each challenger who shared at least 3 puzzles with them, most won first. */
function titleMatches(day: PuzzleDay, champion: PlayerId): TitleMatch[] {
  return [...day.keys()]
    .filter((player) => player !== champion)
    .flatMap((challenger) => {
      const one = match(day, challenger, champion);
      return one
        ? [{ challenger, won: one.won, lost: one.lost, margin: one.margin, shared: one.shared }]
        : [];
    })
    .toSorted((a, b) => b.won - b.lost - (a.won - a.lost));
}

/** Each day of a reign, from its first day to its last, or to `latest` while it goes on. */
export function daysHeld(reign: Reign, latest: IsoDate): IsoDate[] {
  const days: IsoDate[] = [];
  const last = Temporal.PlainDate.from(reign.to ?? latest);
  for (
    let day = Temporal.PlainDate.from(reign.from);
    Temporal.PlainDate.compare(day, last) <= 0;
    day = day.add({ days: 1 })
  ) {
    days.push(day.toString());
  }
  return days;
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

/** One title match on a day: puzzles each side won of those they shared. */
export interface TitleMatch {
  challenger: PlayerId;
  /** Puzzles the challenger won. */
  won: number;
  /** Puzzles the champion won. */
  lost: number;
  /** The challenger's points minus the champion's, over the shared puzzles. */
  margin: number;
  shared: number;
}

/** One player's puzzles won and lost against everyone they had a match with on a day. */
export interface Standing {
  player: PlayerId;
  won: number;
  lost: number;
  /** Their points minus their opponents', summed over the shared puzzles. */
  margin: number;
  /** Players they had a match with. */
  opponents: number;
  /** Puzzles they played that day. */
  puzzles: number;
}

/**
 * The newest day's main event: tonight's title defense, or with the belt vacant going into
 * the day, a battle royal that the day's best wins.
 */
export type MainEvent = TitleDefense | BattleRoyal;

/** The champ against each challenger on the newest day. */
export interface TitleDefense {
  kind: "title defense";
  date: IsoDate;
  /** The champion going into the day. */
  champion: PlayerId;
  /** Has the champion a result that day? Without one there are no matches yet. */
  posted: boolean;
  /** Every challenger who shared at least 3 puzzles with the champion, most won first. */
  matches: TitleMatch[];
}

/** Everyone against everyone for a vacant belt on the newest day. */
export interface BattleRoyal {
  kind: "battle royal";
  date: IsoDate;
  /** Each player with a match, best first: most won minus lost, then the margin. */
  standings: Standing[];
  /** Who takes the belt if the day ends now; nobody on a tie at the top. */
  leader?: PlayerId;
}

/**
 * The newest day's main event: the champion going into the day and their matches so far, or a
 * battle royal when the belt was vacant going into it or is vacated that day.
 */
export function mainEvent(
  results: readonly Played[],
  reigns: readonly Reign[],
): MainEvent | undefined {
  if (results.length === 0) return undefined;
  const date = latestDate(results);
  const before = dayBefore(date);
  const day = puzzleDays(results.filter((result) => result.date === date)).get(date);
  if (!day) return undefined;
  // Held through the day before and not vacated on the day: still going, or lost that day.
  const reign = reigns.find(
    (one) =>
      one.from <= before &&
      (one.to === undefined || (one.to === before && one.lostTo !== undefined)),
  );
  if (!reign) {
    const leader = daysBest(day);
    return {
      kind: "battle royal",
      date,
      standings: dayStandings(day),
      ...(leader && { leader }),
    };
  }
  const posted = day.has(reign.player);
  const matches = posted ? titleMatches(day, reign.player) : [];
  return { kind: "title defense", date, champion: reign.player, posted, matches };
}
