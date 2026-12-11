import type { Player, Result } from "@cheap-pop/core";

/** What a leaderboard ranks on: a number per result, and which way is better. */
export interface Scale {
  /** The number for a result, or `undefined` when it has none (it still counts as played). */
  of(result: Result): number | undefined;
  better: "higher" | "lower";
}

/** Points, 0 to 100: the scale that compares across games. */
export const POINTS: Scale = { of: (result) => result.points, better: "higher" };

/** One player's line in a leaderboard. */
export interface Standing {
  player: Player;
  /** How many puzzles the player has a result for. */
  played: number;
  /** Mean of the scale over the results that have a value; `undefined` when none do. */
  average: number | undefined;
  /** The player's best result on the scale, as they shared it. */
  best: Result;
}

/**
 * Ranks players by their average on a scale, best first.
 *
 * Deliberately simple: no minimum number of plays and no weighting. The real scoring
 * arrives with the stats package. Results for a player the manifest does not know are
 * left out. Merges need no handling here: ingest files a merged player's results under
 * the player they were merged into.
 */
export function leaderboard(
  results: readonly Result[],
  players: readonly Player[],
  scale: Scale = POINTS,
): Standing[] {
  const byId = new Map(players.map((player) => [player.id, player]));
  const sign = scale.better === "higher" ? 1 : -1;
  // Higher is better after the sign is applied; a missing value ranks below any value.
  const rank = (value: number | undefined) => (value === undefined ? -Infinity : sign * value);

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
      const best = rest.reduce(
        (top, result) => (rank(scale.of(result)) > rank(scale.of(top)) ? result : top),
        first,
      );
      const values = own.map((result) => scale.of(result)).filter((v) => v !== undefined);
      const average =
        values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : undefined;
      return [{ player, played: own.length, average, best }];
    })
    .toSorted(
      (a, b) =>
        rank(b.average) - rank(a.average) ||
        b.played - a.played ||
        a.player.name.localeCompare(b.player.name),
    );
}
