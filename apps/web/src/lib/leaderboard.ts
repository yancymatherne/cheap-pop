import type { Player, Result } from "@cheap-pop/core";

/** One player's line in a leaderboard. */
export interface Standing {
  player: Player;
  /** How many puzzles the player has a result for. */
  played: number;
  /** Mean points per puzzle played, from 0 to 100. */
  average: number;
  /** The player's best result, as they shared it. */
  best: Result;
}

/**
 * Ranks players by their average points, best first.
 *
 * Deliberately simple: no minimum number of plays and no weighting. The real scoring
 * arrives with the stats package. Results for a player the manifest does not know are
 * left out. Merges need no handling here: ingest files a merged player's results under
 * the player they were merged into.
 */
export function leaderboard(results: readonly Result[], players: readonly Player[]): Standing[] {
  const byId = new Map(players.map((player) => [player.id, player]));

  const grouped = new Map<string, { player: Player; results: Result[] }>();
  for (const result of results) {
    const player = byId.get(result.player);
    if (!player) continue;
    const entry = grouped.get(player.id) ?? { player, results: [] };
    entry.results.push(result);
    grouped.set(player.id, entry);
  }

  return [...grouped.values()]
    .flatMap(({ player, results: own }) => {
      const [first, ...rest] = own;
      if (!first) return [];
      const best = rest.reduce((top, result) => (result.points > top.points ? result : top), first);
      const average = own.reduce((sum, result) => sum + result.points, 0) / own.length;
      return [{ player, played: own.length, average, best }];
    })
    .toSorted(
      (a, b) =>
        b.average - a.average || b.played - a.played || a.player.name.localeCompare(b.player.name),
    );
}
