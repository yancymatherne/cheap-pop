/** Results puzzle by puzzle or player by day, and when games and players are new. */
import { Temporal, compareText, type GameId, type IsoDate, type Result } from "@cheap-pop/core";
import { getGame } from "@cheap-pop/games";

type Played = Pick<Result, "date" | "game" | "puzzle" | "player" | "points">;

/** A game's name for a badge's detail, or its ID if it is not a known game. */
export const gameName = (id: GameId): string => getGame(id)?.name ?? id;

/** Results grouped by puzzle: game and puzzle together. */
export const byPuzzle = <T extends Pick<Result, "game" | "puzzle">>(results: readonly T[]) =>
  Map.groupBy(results, (result) => `${result.game}|${result.puzzle}`);

/** Each player's results on each day, a group per player and day. */
export const byPlayerDay = <T extends Pick<Result, "date" | "player">>(results: readonly T[]) =>
  Map.groupBy(results, (result) => `${result.date}|${result.player}`).values();

/** The one result with the most points on a puzzle at least two played, or nothing on a tie. */
export function soleBest<T extends Played>(puzzle: readonly T[]): T | undefined {
  if (puzzle.length < 2) return undefined;
  const [first, second] = puzzle.toSorted((a, b) => b.points - a.points);
  return first!.points > second!.points ? first : undefined;
}

/**
 * Days at the start of the data when nothing counts as new: the chat export begins in the middle
 * of things, so a game or player first seen then had been playing all along.
 */
export const WARM_UP_DAYS = 7;

/** The day each game first appears, and whether a date is past the warm-up. */
export function debuts(results: readonly Pick<Result, "date" | "game">[]) {
  const games = new Map<GameId, IsoDate>();
  for (const result of results.toSorted((a, b) => compareText(a.date, b.date))) {
    if (!games.has(result.game)) games.set(result.game, result.date);
  }
  // The first game to appear did so on the first day of the data.
  const first = games.values().next().value;
  const warm = first && Temporal.PlainDate.from(first).add({ days: WARM_UP_DAYS }).toString();
  return { games, pastWarmUp: (date: IsoDate) => warm !== undefined && date >= warm };
}
