import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";

/** How many results each game has. Games with none are absent. */
export function resultCounts(results: readonly Result[]): Map<GameId, number> {
  const counts = new Map<GameId, number>();
  for (const result of results) counts.set(result.game, (counts.get(result.game) ?? 0) + 1);
  return counts;
}

/** A puzzle date (`2026-12-08`) as a short day (`Dec 8`). Dates have no zone, so none is applied. */
export function formatDay(date: string): string {
  return Temporal.PlainDate.from(date).toLocaleString("en-US", { month: "short", day: "numeric" });
}

/** The latest puzzle of a game: who posted it and who has not. */
export interface LatestPuzzle {
  puzzle: string;
  date: IsoDate;
  /** Everyone who has ever played the game: those who posted, most points first, then the rest. */
  rows: { player: PlayerId; result: Result | undefined }[];
}

/** The game's latest puzzle by date, from one game's results. Undefined for none. */
export function latestPuzzle(results: readonly Result[]): LatestPuzzle | undefined {
  const last = results.reduce<Result | undefined>(
    (latest, result) => (latest === undefined || result.date > latest.date ? result : latest),
    undefined,
  );
  if (!last) return undefined;
  const posted = results
    .filter((result) => result.puzzle === last.puzzle)
    .toSorted((a, b) => b.points - a.points);
  const players = [...new Set(results.map((result) => result.player))];
  return {
    puzzle: last.puzzle,
    date: last.date,
    rows: [
      ...posted.map((result) => ({ player: result.player, result })),
      ...players
        .filter((player) => !posted.some((result) => result.player === player))
        .toSorted()
        .map((player) => ({ player, result: undefined })),
    ],
  };
}

/** A numbered puzzle's number as "#1,276"; undefined for a daily puzzle, keyed by its date. */
export const puzzleNumber = (puzzle: string): string | undefined =>
  /^\d+$/.test(puzzle) ? `#${Number(puzzle).toLocaleString("en-US")}` : undefined;
