import type { Facts, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";

/**
 * The facts badges and records are computed from. Chat stats are not loaded yet, so no
 * badge that counts chat can be earned here; the badge set (#222) loads them when one does.
 */
export const siteFacts = (
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
): Facts => ({
  results: [...results],
  chatDays: [],
  context: { players: manifest.players, games: manifest.games },
});
