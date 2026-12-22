import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { resultCounts } from "./games";

/** How far back "recent" reaches: a game with no result in this many days is retired. */
export const RECENT_DAYS = 30;

/** A game on the card. `G` is the game and `P` a player, anything with an ID. */
export interface CardGame<G, P> {
  game: G;
  /** Results in the last `RECENT_DAYS` days, the data's last day included. */
  recent: number;
  /** Who has a result on the data's last day, in the order of the players given. */
  played: P[];
}

export interface RetiredGame<G> {
  game: G;
  /** The last day anyone played it. */
  last: IsoDate;
}

/**
 * The games on the card: those played in the last `RECENT_DAYS` days and those never played
 * yet, most recent results first; and the retired ones, played before but not since, most
 * recently played first.
 */
export function theCard<G extends { id: GameId }, P extends { id: PlayerId }>(
  games: readonly G[],
  players: readonly P[],
  results: readonly Result[],
  latest: IsoDate,
): { active: CardGame<G, P>[]; retired: RetiredGame<G>[] } {
  const since = Temporal.PlainDate.from(latest)
    .subtract({ days: RECENT_DAYS - 1 })
    .toString();
  const recent = resultCounts(results.filter((result) => result.date >= since));
  const last = new Map<GameId, IsoDate>();
  for (const result of results) {
    if (result.date > (last.get(result.game) ?? "")) last.set(result.game, result.date);
  }
  const active: CardGame<G, P>[] = [];
  const retired: RetiredGame<G>[] = [];
  for (const game of games) {
    const lastPlayed = last.get(game.id);
    if (lastPlayed && !recent.has(game.id)) {
      retired.push({ game, last: lastPlayed });
      continue;
    }
    const playedIds = new Set<PlayerId>();
    for (const result of results) {
      if (result.game === game.id && result.date === latest) playedIds.add(result.player);
    }
    const played = players.filter((player) => playedIds.has(player.id));
    active.push({ game, recent: recent.get(game.id) ?? 0, played });
  }
  return {
    active: active.toSorted((a, b) => b.recent - a.recent),
    retired: retired.toSorted((a, b) => b.last.localeCompare(a.last)),
  };
}
