import {
  Temporal,
  type GameId,
  type IsoDate,
  type Player,
  type PlayerId,
  type Result,
} from "@cheap-pop/core";
import {
  averagePoints,
  coreMetrics,
  headToHead,
  inPeriod,
  periodKey,
  previousPeriod,
  puzzlerRating,
  type Matchup,
  type PuzzlerRating,
} from "@cheap-pop/stats";
import { gameScale, leaderboard } from "./leaderboard";

/** The profile's tiles: the latest week's rating and results, and the streaks. */
export interface ProfileWeek {
  rating: PuzzlerRating | undefined;
  /** This week's rating less last week's; undefined when either week has no results. */
  change: number | undefined;
  played: number;
  games: number;
  averagePoints: number | undefined;
  currentStreak: number;
  longestStreak: number;
}

export function profileWeek(
  results: readonly Result[],
  player: PlayerId,
  latest: IsoDate,
): ProfileWeek {
  const theirs = results.filter((result) => result.player === player);
  const week = inPeriod(theirs, "week", latest);
  const before = inPeriod(theirs, "week", previousPeriod("week", periodKey("week", latest))!);
  const rating = puzzlerRating(week);
  const earlier = puzzlerRating(before);
  const [metrics] = coreMetrics(theirs, latest);
  return {
    rating,
    change: rating && earlier && rating.rating - earlier.rating,
    played: week.length,
    games: new Set(week.map((result) => result.game)).size,
    averagePoints: week.length > 0 ? averagePoints(week) : undefined,
    currentStreak: metrics?.currentStreak ?? 0,
    longestStreak: metrics?.longestStreak ?? 0,
  };
}

/** One week of the rating trend, keyed by its Monday; a rating is undefined for no results. */
export interface TrendWeek {
  week: IsoDate;
  player: number | undefined;
  group: number | undefined;
}

/** The player's weekly Puzzler Rating and the whole group's, over the last `weeks` weeks. */
export function ratingTrend(
  results: readonly Result[],
  player: PlayerId,
  latest: IsoDate,
  weeks: number,
): TrendWeek[] {
  const last = Temporal.PlainDate.from(periodKey("week", latest));
  return Array.from({ length: weeks }, (_, index) => {
    const week = last.subtract({ weeks: weeks - 1 - index }).toString();
    const all = inPeriod(results, "week", week);
    return {
      week,
      player: puzzlerRating(all.filter((result) => result.player === player))?.rating,
      group: puzzlerRating(all)?.rating,
    };
  });
}

/** The player's matchups, from their side, most played first. */
export const rivals = (results: readonly Result[], player: PlayerId): Matchup[] =>
  headToHead(results)
    .filter((pair) => pair.player === player)
    .toSorted(
      (a, b) => b.wins + b.losses + b.ties - (a.wins + a.losses + a.ties) || b.wins - a.wins,
    );

/** A game the player does well at: their average points there and their place among everyone. */
export interface BestGame {
  game: GameId;
  averagePoints: number;
  place: number;
  /** How many players have played it. */
  of: number;
}

/**
 * The player's games, best place first, then highest average points. Each place is the one
 * on the game's page, which ranks on the game's own score: in Connections, fewest mistakes.
 */
export function bestGames(
  results: readonly Result[],
  player: PlayerId,
  players: readonly Player[],
): BestGame[] {
  return [...Map.groupBy(results, (result) => result.game)]
    .flatMap(([game, all]) => {
      const standings = leaderboard(all, players, gameScale(game).scale);
      const mine = standings.find((standing) => standing.player.id === player);
      if (!mine) return [];
      const own = all.filter((result) => result.player === player);
      return [{ game, averagePoints: averagePoints(own), place: mine.place, of: standings.length }];
    })
    .toSorted((a, b) => a.place - b.place || b.averagePoints - a.averagePoints);
}

/** Head-to-heads a game needs before it can be a player's Finisher. */
export const FINISHER_HEAD_TO_HEADS = 10;

/** A player's Finisher: their best game by win rate, and the head-to-heads behind it. */
export interface Finisher {
  game: GameId;
  won: number;
  /** Head-to-heads in the game: won, lost and tied. */
  of: number;
}

/** Whether `one` won a larger share of its head-to-heads than `other`, or as large from more. */
const beats = (one: Finisher, other: Finisher) =>
  one.won * other.of - other.won * one.of > 0 ||
  (one.won * other.of === other.won * one.of && one.of > other.of);

/**
 * The player's Finisher: the game where they won the largest share of their head-to-heads, at
 * least 10, the one with more head-to-heads on a tie. Undefined until a game has enough.
 */
export function finisher(results: readonly Result[], player: PlayerId): Finisher | undefined {
  let best: Finisher | undefined;
  for (const [game, all] of Map.groupBy(results, (result) => result.game)) {
    const one: Finisher = { game, won: 0, of: 0 };
    for (const matchup of headToHead(all)) {
      if (matchup.player !== player) continue;
      one.won += matchup.wins;
      one.of += matchup.wins + matchup.losses + matchup.ties;
    }
    if (one.of < FINISHER_HEAD_TO_HEADS) continue;
    if (!best || beats(one, best)) best = one;
  }
  return best;
}

/** Spokes of a game shape: the group's most-played games. */
export const SHAPE_GAMES = 10;

/** One spoke of a player's game shape. */
export interface ShapeGame {
  game: GameId;
  /** The player's average points in the game, 0 to 100: undefined when they have not played it. */
  player: number | undefined;
  /**
   * Everyone else's average points in the game, over all their results: undefined when nobody
   * else has played it. Not the whole group's, which a player who posts most of the results
   * would mostly be.
   */
  others: number | undefined;
  /** The player's results in the game, so a spike resting on a few can be told apart. */
  results: number;
}

/**
 * A player's average points in each of the group's ten most-played games, beside everyone
 * else's. The spokes are the same for every player, most-played first (then by game), so any
 * two players' shapes line up. No minimum: a game played once shows that one result (ADR-005).
 */
export function gameShape(results: readonly Result[], player: PlayerId): ShapeGame[] {
  const totals = new Map<
    GameId,
    { game: GameId; mine: number; mineCount: number; others: number; othersCount: number }
  >();
  for (const result of results) {
    let total = totals.get(result.game);
    if (!total) {
      total = { game: result.game, mine: 0, mineCount: 0, others: 0, othersCount: 0 };
      totals.set(result.game, total);
    }
    if (result.player === player) {
      total.mine += result.points;
      total.mineCount++;
    } else {
      total.others += result.points;
      total.othersCount++;
    }
  }
  return [...totals.values()]
    .toSorted(
      (a, b) =>
        b.mineCount + b.othersCount - (a.mineCount + a.othersCount) || a.game.localeCompare(b.game),
    )
    .slice(0, SHAPE_GAMES)
    .map((total) => ({
      game: total.game,
      player: total.mineCount > 0 ? total.mine / total.mineCount : undefined,
      others: total.othersCount > 0 ? total.others / total.othersCount : undefined,
      results: total.mineCount,
    }));
}
