import {
  compareText,
  count,
  defineBadge,
  type Award,
  type PlayerId,
  listed,
} from "@cheap-pop/core";
import { clearLeader } from "../leader";
import { latestDate, periodKey, weekEnded } from "../periods";
import { puzzlerRating } from "../rating";

/** Weeks first on the board for each tier. */
export const CREAM_OF_THE_CROP_TIERS: readonly number[] = [1, 5, 20, 50];

/**
 * First on a week's board, the Puzzler Rating over that week's results (everyone ranked, no
 * minimum: ADR-005), at 1, 5, 20 and 50 weeks. A week counts on its Sunday once it is over, and for
 * nobody on a tie.
 */
export const creamOfTheCrop = defineBadge({
  id: "cream-of-the-crop",
  name: "Cream of the Crop",
  icon: "🥇",
  rule: `First on a week's leaderboard, tiers at ${listed(CREAM_OF_THE_CROP_TIERS)} weeks.`,
  kind: "tiered",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    const weeks = Map.groupBy(facts.results, (result) => periodKey("week", result.date));
    const won = new Map<PlayerId, number>();
    const awards: Award[] = [];
    for (const [monday, results] of [...weeks].toSorted(([a], [b]) => compareText(a, b))) {
      const sunday = weekEnded(monday, latest);
      if (!sunday) continue;
      const ratings = new Map<PlayerId, number>();
      for (const [player, theirs] of Map.groupBy(results, (result) => result.player)) {
        ratings.set(player, puzzlerRating(theirs)?.rating ?? 0);
      }
      const leader = clearLeader(ratings, 0);
      if (!leader) continue;
      const weeksWon = (won.get(leader) ?? 0) + 1;
      won.set(leader, weeksWon);
      const tier = CREAM_OF_THE_CROP_TIERS.indexOf(weeksWon) + 1;
      if (tier > 0) {
        awards.push({
          player: leader,
          earnedOn: sunday,
          tier,
          detail: `first on the board ${count(weeksWon, "week")}`,
        });
      }
    }
    return awards;
  },
});
