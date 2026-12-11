import type { GameId, Result } from "@cheap-pop/core";

/** How many results each game has. Games with none are absent. */
export function resultCounts(results: readonly Result[]): Map<GameId, number> {
  const counts = new Map<GameId, number>();
  for (const result of results) counts.set(result.game, (counts.get(result.game) ?? 0) + 1);
  return counts;
}

/** A puzzle date (`2026-12-08`) as a short day (`Dec 8`). Dates have no zone, so none is applied. */
export function formatDay(date: string): string {
  return dayFormat.format(new Date(`${date}T00:00:00Z`));
}

const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
