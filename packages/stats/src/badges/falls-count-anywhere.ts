import { defineBadge } from "@cheap-pop/core";
import { byPuzzle, debuts, gameName, soleBest } from "../puzzles";

/** The best score on a puzzle the day a new game first appears in the chat, after the warm-up. */
export const fallsCountAnywhere = defineBadge({
  id: "falls-count-anywhere",
  name: "Falls Count Anywhere",
  icon: "🗺️",
  rule: "The best score on a puzzle the day a new game first appears.",
  kind: "once",
  evaluate(facts) {
    const { games, pastWarmUp } = debuts(facts.results);
    return [...byPuzzle(facts.results).values()].flatMap((puzzle) => {
      const best = soleBest(puzzle);
      return best && pastWarmUp(best.date) && games.get(best.game) === best.date
        ? [{ player: best.player, earnedOn: best.date, detail: `new game: ${gameName(best.game)}` }]
        : [];
    });
  },
});
