import { compareText, defineBadge, type Award, type IsoDate } from "@cheap-pop/core";
import { byPuzzle, debuts, gameName, soleBest } from "../puzzles";

/**
 * The best score on a puzzle with your first result in a game others have already played: never
 * on the game's first day, which is Falls Count Anywhere's, and not in the warm-up.
 */
export const runIn = defineBadge({
  id: "run-in",
  name: "Run-In",
  icon: "🏃",
  rule: "The best score on a puzzle with your first result in a game others already play.",
  kind: "once",
  evaluate(facts) {
    const { games, pastWarmUp } = debuts(facts.results);
    // The day each player first played each game.
    const firstPlayed = new Map<string, IsoDate>();
    for (const { player, game, date } of facts.results.toSorted((a, b) =>
      compareText(a.date, b.date),
    )) {
      const key = `${player}|${game}`;
      if (!firstPlayed.has(key)) firstPlayed.set(key, date);
    }
    const awards: Award[] = [];
    for (const puzzle of byPuzzle(facts.results).values()) {
      const best = soleBest(puzzle);
      if (!best || !pastWarmUp(best.date) || games.get(best.game) === best.date) continue;
      if (firstPlayed.get(`${best.player}|${best.game}`) !== best.date) continue;
      awards.push({
        player: best.player,
        earnedOn: best.date,
        detail: `first ${gameName(best.game)}`,
      });
    }
    return awards;
  },
});
