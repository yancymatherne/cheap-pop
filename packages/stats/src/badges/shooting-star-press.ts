import { defineBadge } from "@cheap-pop/core";
import { byPuzzle, gameName } from "../puzzles";

/** Players a puzzle needs. */
export const SHOOTING_STAR_PRESS_PLAYERS = 3;

/** The only perfect on a puzzle at least 3 players did. */
export const shootingStarPress = defineBadge({
  id: "shooting-star-press",
  name: "Shooting Star Press",
  icon: "🌠",
  rule: "The only perfect on a puzzle at least 3 players did.",
  kind: "once",
  evaluate: (facts) =>
    [...byPuzzle(facts.results).values()].flatMap((puzzle) => {
      const [only, another] = puzzle.filter((result) => result.perfect);
      return only && !another && puzzle.length >= SHOOTING_STAR_PRESS_PLAYERS
        ? [
            {
              player: only.player,
              earnedOn: only.date,
              detail: `the only perfect ${gameName(only.game)}`,
            },
          ]
        : [];
    }),
});
