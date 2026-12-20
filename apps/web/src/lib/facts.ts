import type { ChatDay, Facts, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";

/** The facts badges and records are computed from. */
export const siteFacts = (
  results: readonly Result[],
  chatDays: readonly ChatDay[],
  manifest: Pick<Manifest, "players" | "games">,
): Facts => ({
  results: [...results],
  chatDays: [...chatDays],
  context: { players: manifest.players, games: manifest.games },
});
