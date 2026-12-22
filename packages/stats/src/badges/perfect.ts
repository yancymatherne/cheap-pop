import { TALLY_TIERS, count, defineBadge, listed, tallyAwards, type Badge } from "@cheap-pop/core";
import { games, type GameDef } from "@cheap-pop/games";

/** Perfect results in one game, by that game's own rule: the first, the 10th and the 50th. */
const perfectIn = (game: GameDef): Badge =>
  defineBadge({
    id: `perfect-${game.id}`,
    name: `Perfect in ${game.name}`,
    icon: game.icon,
    rule: `A perfect result in ${game.name}, by its own rule, tiers at ${listed(TALLY_TIERS)}.`,
    kind: "tiered",
    evaluate: ({ results }) =>
      tallyAwards(
        results.filter((result) => result.game === game.id && result.perfect),
        (perfects) => (perfects === 1 ? "First perfect" : count(perfects, "perfect")),
      ),
  });

/** A Perfect badge for every game, so a new game has one from its first day. */
export const perfectBadges: readonly Badge[] = games.map(perfectIn);
