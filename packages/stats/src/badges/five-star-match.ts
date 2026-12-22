import { count, defineBadge, type Award } from "@cheap-pop/core";
import { byPlayerDay } from "../puzzles";

/** Perfect results a day needs. */
export const FIVE_STAR_PERFECTS = 5;

/** A perfect match, five times over: 5 perfect results in one day. */
export const fiveStarMatch = defineBadge({
  id: "five-star-match",
  name: "Five-Star Match",
  icon: "⭐",
  rule: "5 perfect results in one day.",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    for (const theirs of byPlayerDay(facts.results)) {
      const perfects = theirs.filter((result) => result.perfect).length;
      if (perfects < FIVE_STAR_PERFECTS) continue;
      const [first] = theirs;
      if (!first) continue;
      const { player, date } = first;
      awards.push({ player, earnedOn: date, detail: `${count(perfects, "perfect")} in a day` });
    }
    return awards;
  },
});
