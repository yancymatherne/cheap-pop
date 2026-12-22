import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { resultCounts } from "./games";

/** How far back "recent" reaches, for the count of a game's recent results. */
export const RECENT_DAYS = 30;

/** A game on the card. `G` is the game and `P` a player, anything with an ID. */
export interface CardGame<G, P> {
  game: G;
  /** Results in the last `RECENT_DAYS` days, the data's last day included. */
  recent: number;
  /** The last day anyone played it; undefined for a game nobody has played yet. */
  last: IsoDate | undefined;
  /** Who has a result on the data's last day, in the order of the players given. */
  played: P[];
}

/**
 * Every game on the card, nothing hidden: the most results in the last `RECENT_DAYS` days
 * first, then the most recently played, so a game nobody plays any more sinks to the bottom on
 * its own. Games nobody has played yet come last.
 */
export function theCard<G extends { id: GameId }, P extends { id: PlayerId }>(
  games: readonly G[],
  players: readonly P[],
  results: readonly Result[],
  latest: IsoDate,
): CardGame<G, P>[] {
  const since = Temporal.PlainDate.from(latest)
    .subtract({ days: RECENT_DAYS - 1 })
    .toString();
  const recent = resultCounts(results.filter((result) => result.date >= since));
  const last = new Map<GameId, IsoDate>();
  const playedLatest = new Map<GameId, Set<PlayerId>>();
  for (const result of results) {
    if (result.date > (last.get(result.game) ?? "")) last.set(result.game, result.date);
    if (result.date === latest) {
      const ids = playedLatest.get(result.game) ?? new Set<PlayerId>();
      playedLatest.set(result.game, ids.add(result.player));
    }
  }
  return games
    .map((game) => ({
      game,
      recent: recent.get(game.id) ?? 0,
      last: last.get(game.id),
      played: players.filter((player) => playedLatest.get(game.id)?.has(player.id)),
    }))
    .toSorted((a, b) => b.recent - a.recent || (b.last ?? "").localeCompare(a.last ?? ""));
}
