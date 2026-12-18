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
  type PairRecord,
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

/** The player's head-to-head records, from their side, most played first. */
export const rivals = (results: readonly Result[], player: PlayerId): PairRecord[] =>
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
