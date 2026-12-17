import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { resultCounts } from "./games";

/** How far back "recent" reaches: a game with no result in this many days is retired. */
export const RECENT_DAYS = 30;

export interface CardGame {
  game: GameId;
  /** Results in the last `RECENT_DAYS` days, the data's last day included. */
  recent: number;
  /** Who has a result on the data's last day. */
  played: ReadonlySet<PlayerId>;
}

export interface RetiredGame {
  game: GameId;
  /** The last day anyone played it. */
  last: IsoDate;
}

/**
 * The games on the card: those played in the last `RECENT_DAYS` days and those never played
 * yet, most recent results first; and the retired ones, played before but not since, most
 * recently played first.
 */
export function theCard(
  games: readonly GameId[],
  results: readonly Result[],
  latest: IsoDate,
): { active: CardGame[]; retired: RetiredGame[] } {
  const since = Temporal.PlainDate.from(latest)
    .subtract({ days: RECENT_DAYS - 1 })
    .toString();
  const recent = resultCounts(results.filter((result) => result.date >= since));
  const last = new Map<GameId, IsoDate>();
  for (const result of results) {
    if (result.date > (last.get(result.game) ?? "")) last.set(result.game, result.date);
  }
  const retired = games.filter((game) => last.has(game) && !recent.has(game));
  const active = games
    .filter((game) => !retired.includes(game))
    .map((game) => ({
      game,
      recent: recent.get(game) ?? 0,
      played: new Set(
        results
          .filter((result) => result.game === game && result.date === latest)
          .map((result) => result.player),
      ),
    }));
  return {
    active: active.toSorted((a, b) => b.recent - a.recent),
    retired: retired
      .map((game) => ({ game, last: last.get(game)! }))
      .toSorted((a, b) => b.last.localeCompare(a.last)),
  };
}
