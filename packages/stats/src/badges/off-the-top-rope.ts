import { defineBadge, type Award, type Result } from "@cheap-pop/core";
import { latestDate, periodKey, weekEnded } from "../periods";
import { byPuzzle, gameName } from "../puzzles";

/** A puzzle's average points. */
const average = (puzzle: readonly Pick<Result, "points">[]) =>
  puzzle.reduce((sum, result) => sum + result.points, 0) / puzzle.length;

/**
 * Perfect on the week's hardest puzzle: the lowest average points of any puzzle at least two
 * played, Monday to Sunday. Earned on the Sunday once the week is over; a tie for hardest counts
 * none.
 */
export const offTheTopRope = defineBadge({
  id: "off-the-top-rope",
  name: "Off the Top Rope",
  icon: "🪂",
  kind: "once",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    const shared = [...byPuzzle(facts.results).values()].filter((puzzle) => puzzle.length >= 2);
    const awards: Award[] = [];
    for (const [week, puzzles] of Map.groupBy(shared, (puzzle) =>
      periodKey("week", puzzle[0]!.date),
    )) {
      const sunday = weekEnded(week, latest);
      if (!sunday) continue;
      const [hardest, next] = puzzles.toSorted((a, b) => average(a) - average(b));
      if (!hardest || (next && average(next) === average(hardest))) continue;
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
