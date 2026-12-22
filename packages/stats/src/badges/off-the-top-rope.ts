import { defineBadge, type Award, type Result } from "@cheap-pop/core";
import { averagePoints } from "../metrics";
import { latestDate, periodKey, weekEnded } from "../periods";
import { byPuzzle, gameName } from "../puzzles";

/**
 * Perfect on the week's hardest puzzle: the lowest average points of any puzzle at least two
 * played, Monday to Sunday. Earned on the Sunday once the week is over; a tie for hardest counts
 * none.
 */
export const offTheTopRope = defineBadge({
  id: "off-the-top-rope",
  name: "Off the Top Rope",
  icon: "🪂",
  rule: "A perfect on the week's hardest puzzle.",
  kind: "once",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    // Each week's puzzles that at least two played.
    const weeks = new Map<string, Result[][]>();
    for (const puzzle of byPuzzle(facts.results).values()) {
      const [first, second] = puzzle;
      if (!first || !second) continue;
      const week = periodKey("week", first.date);
      const puzzles = weeks.get(week);
      if (puzzles) {
        puzzles.push(puzzle);
      } else {
        weeks.set(week, [puzzle]);
      }
    }
    const awards: Award[] = [];
    for (const [week, puzzles] of weeks) {
      const sunday = weekEnded(week, latest);
      if (!sunday) continue;
      const [hardest, next] = puzzles.toSorted((a, b) => averagePoints(a) - averagePoints(b));
      if (!hardest || (next && averagePoints(next) === averagePoints(hardest))) continue;
      for (const result of hardest.filter((one) => one.perfect)) {
        awards.push({
          player: result.player,
          earnedOn: sunday,
          detail: `perfect on the week's hardest: ${gameName(result.game)}`,
        });
      }
    }
    return awards;
  },
});
