import { defineBadge } from "@cheap-pop/core";
import { isBotch } from "@cheap-pop/games";
import { byPuzzle } from "../puzzles";

/** Others on a puzzle, none of whom botched it. */
export const BOTCH_OTHERS = 2;

/** Botch a puzzle at least 2 others played without a botch. */
export const botch = defineBadge({
  id: "botch",
  name: "Botch",
  icon: "🤦",
  rule: "Botch a puzzle others didn't, at least 2 of them.",
  kind: "once",
  evaluate: (facts) =>
    [...byPuzzle(facts.results).values()].flatMap((puzzle) => {
      const [only, another] = puzzle.filter(isBotch);
      return only && !another && puzzle.length > BOTCH_OTHERS
        ? [
            {
              player: only.player,
              earnedOn: only.date,
              detail: "botched a puzzle others didn't",
            },
          ]
        : [];
    }),
});
