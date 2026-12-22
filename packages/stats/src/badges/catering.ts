import { Temporal, defineBadge, type Award } from "@cheap-pop/core";
import { latestDate } from "../periods";

/** Days in a row without a result. */
export const CATERING_DAYS = 7;

/**
 * 7 days in a row without a result, after you started playing: around for the food. Earned on
 * the seventh day, whether or not you have come back since.
 */
export const catering = defineBadge({
  id: "catering",
  name: "Catering",
  icon: "🍱",
  rule: "7 days in a row without a result: around for the food.",
  kind: "once",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    const awards: Award[] = [];
    for (const [player, theirs] of Map.groupBy(facts.results, (result) => result.player)) {
      const days = [...new Set(theirs.map((result) => result.date))].toSorted();
      // Each day played, then the day after the gap that follows it.
      for (const [index, date] of days.entries()) {
        const seventh = Temporal.PlainDate.from(date).add({ days: CATERING_DAYS }).toString();
        const next = days[index + 1] ?? Temporal.PlainDate.from(latest).add({ days: 1 }).toString();
        if (seventh < next) {
          awards.push({
            player,
            earnedOn: seventh,
            detail: `${CATERING_DAYS} days without a result`,
          });
        }
      }
    }
    return awards;
  },
});
