import { defineBadge, type Award } from "@cheap-pop/core";
import { byPlayerDay } from "../puzzles";

/** Results in one day. */
export const TEN_COUNT_RESULTS = 10;

/** 10 results in one day. */
export const tenCount = defineBadge({
  id: "ten-count",
  name: "Ten Count",
  icon: "🔟",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    for (const theirs of byPlayerDay(facts.results)) {
      if (theirs.length < TEN_COUNT_RESULTS) continue;
      const { player, date } = theirs[0]!;
      awards.push({ player, earnedOn: date, detail: `${theirs.length} results in a day` });
    }
    return awards;
  },
});
