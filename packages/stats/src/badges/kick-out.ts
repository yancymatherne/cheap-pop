import { defineBadge } from "@cheap-pop/core";
import { getGame } from "@cheap-pop/games";

/** Solve on the last possible try: Connections with three mistakes, The Loop on the fifth. */
export const kickOut = defineBadge({
  id: "kick-out",
  name: "Kick Out",
  icon: "😮‍💨",
  rule: "Solve on the last possible try.",
  kind: "once",
  evaluate: (facts) =>
    facts.results.flatMap((result) => {
      const game = getGame(result.game);
      return result.solved && game?.lastTry !== undefined && result.attempts === game.lastTry
        ? [{ player: result.player, earnedOn: result.date, detail: `${game.name} on the last try` }]
        : [];
    }),
});
