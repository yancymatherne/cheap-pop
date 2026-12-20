import { defineBadge, type Award, type GameId, type IsoDate, type PlayerId } from "@cheap-pop/core";
import { byPuzzle, soleBest } from "../puzzles";

/** Games a day needs the best score in. */
export const TRIPLE_THREAT_GAMES = 5;

/** The best score on a puzzle in 5 different games on one day. */
export const tripleThreat = defineBadge({
  id: "triple-threat",
  name: "Triple Threat",
  icon: "🔱",
  kind: "once",
  evaluate(facts) {
    // For each day, each player's games with the best score.
    const days = new Map<IsoDate, Map<PlayerId, Set<GameId>>>();
    for (const puzzle of byPuzzle(facts.results).values()) {
      const top = soleBest(puzzle);
      if (!top) continue;
      const day = days.get(top.date) ?? new Map<PlayerId, Set<GameId>>();
      day.set(top.player, (day.get(top.player) ?? new Set()).add(top.game));
      days.set(top.date, day);
    }
    const awards: Award[] = [];
    for (const [date, day] of days) {
      for (const [player, games] of day) {
        if (games.size >= TRIPLE_THREAT_GAMES) {
          awards.push({ player, earnedOn: date, detail: `the best in ${games.size} games` });
        }
      }
    }
    return awards;
  },
});
