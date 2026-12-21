import { Temporal, type GameId, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";

/** How many results each game has. Games with none are absent. */
export function resultCounts(results: readonly Result[]): Map<GameId, number> {
  const counts = new Map<GameId, number>();
  for (const result of results) counts.set(result.game, (counts.get(result.game) ?? 0) + 1);
  return counts;
}

/** The `limit` games with the most results, most first, then by ID. */
export const mostPlayed = (results: readonly Result[], limit: number): GameId[] =>
  [...resultCounts(results)]
    .toSorted(([a, more], [b, fewer]) => fewer - more || a.localeCompare(b))
    .slice(0, limit)
    .map(([game]) => game);

/** A game's page. */
export const gameHref = (game: GameId) => `/game?id=${encodeURIComponent(game)}`;

/** Whether a puzzle date is the visitor's today, so a result for it may still be posted. */
export const isToday = (date: string): boolean => Temporal.Now.plainDateISO().toString() === date;

/** One puzzle of a game: who posted it and who has not. */
export interface PuzzleResults {
  puzzle: string;
  date: IsoDate;
  /** Everyone who has ever played the game: those who posted, most points first, then the rest. */
  rows: { player: PlayerId; result: Result | undefined }[];
}

/** A puzzle's results, from one game's results. Undefined when nobody posted it. */
export function puzzleResults(
  results: readonly Result[],
  puzzle: string,
): PuzzleResults | undefined {
  const posted = results
    .filter((result) => result.puzzle === puzzle)
    .toSorted((a, b) => b.points - a.points);
  const [top] = posted;
  if (!top) return undefined;
  const players = [...new Set(results.map((result) => result.player))];
  return {
    puzzle,
    date: top.date,
    rows: [
      ...posted.map((result) => ({ player: result.player, result })),
      ...players
        .filter((player) => !posted.some((result) => result.player === player))
        .toSorted()
        .map((player) => ({ player, result: undefined })),
    ],
  };
}

/** The game's latest puzzle by date, from one game's results. Undefined for none. */
export function latestPuzzle(results: readonly Result[]): PuzzleResults | undefined {
  const last = results.reduce<Result | undefined>(
    (latest, result) => (latest === undefined || result.date > latest.date ? result : latest),
    undefined,
  );
  return last && puzzleResults(results, last.puzzle);
}

/** A numbered puzzle's number as "#1,276"; undefined for a daily puzzle, keyed by its date. */
export const puzzleNumber = (puzzle: string): string | undefined =>
  /^\d+$/.test(puzzle) ? `#${Number(puzzle).toLocaleString("en-US")}` : undefined;
