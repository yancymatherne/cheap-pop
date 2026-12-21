import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { resultCounts } from "./games";

/** How far back "recent" reaches: a game with no result in this many days is retired. */
export const RECENT_DAYS = 30;

/** A game on the card. `G` is the game, anything with an ID. */
export interface CardGame<G> {
  game: G;
  /** Results in the last `RECENT_DAYS` days, the data's last day included. */
  recent: number;
  /** Who has a result on the data's last day. */
  played: ReadonlySet<PlayerId>;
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
export function theCard<G extends { id: GameId }>(
  games: readonly G[],
  results: readonly Result[],
  latest: IsoDate,
): { active: CardGame<G>[]; retired: RetiredGame<G>[] } {
  const since = Temporal.PlainDate.from(latest)
    .subtract({ days: RECENT_DAYS - 1 })
    .toString();
  const recent = resultCounts(results.filter((result) => result.date >= since));
  const last = new Map<GameId, IsoDate>();
  for (const result of results) {
    if (result.date > (last.get(result.game) ?? "")) last.set(result.game, result.date);
  }
  const active: CardGame<G>[] = [];
  const retired: RetiredGame<G>[] = [];
  for (const game of games) {
    const lastPlayed = last.get(game.id);
    if (lastPlayed && !recent.has(game.id)) {
      retired.push({ game, last: lastPlayed });
      continue;
    }
    const played = new Set<PlayerId>();
    for (const result of results) {
      if (result.game === game.id && result.date === latest) played.add(result.player);
    }
    active.push({ game, recent: recent.get(game.id) ?? 0, played });
  }
  return {
    active: active.toSorted((a, b) => b.recent - a.recent),
    retired: retired.toSorted((a, b) => b.last.localeCompare(a.last)),
  };
}
