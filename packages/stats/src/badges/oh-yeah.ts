import { count, defineBadge, type Award } from "@cheap-pop/core";
import { byPlayerDay } from "../puzzles";

/** Results a day needs. */
export const OH_YEAH_RESULTS = 3;

/** Perfect in every game you played on a day, at least 3. */
export const ohYeah = defineBadge({
  id: "oh-yeah",
  name: "Oh Yeah!",
  icon: "💯",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    for (const theirs of byPlayerDay(facts.results)) {
      if (theirs.length < OH_YEAH_RESULTS || !theirs.every((result) => result.perfect)) continue;
      const { player, date } = theirs[0]!;
      awards.push({ player, earnedOn: date, detail: `perfect in ${count(theirs.length, "game")}` });
    }
    return awards;
  },
});
