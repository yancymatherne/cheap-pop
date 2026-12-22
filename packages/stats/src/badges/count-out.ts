import { Temporal, defineBadge, type Award, type IsoDate } from "@cheap-pop/core";
import { latestDate } from "../periods";
import { streakDays } from "../streaks";

/** Days a streak must have lasted. */
export const COUNT_OUT_DAYS = 10;

/**
 * Didn't make it back to the ring: a streak of 10 or more days ends. Earned on the first day
 * missed, once the data reaches it.
 */
export const countOut = defineBadge({
  id: "count-out",
  name: "Count-Out",
  icon: "⏲️",
  rule: "A streak of 10 days or more ends.",
  kind: "once",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    const streaks = streakDays(facts.results);
    const played = new Set(streaks.map(({ player, date }) => `${player}|${date}`));
    const awards: Award[] = [];
    for (const { player, date, days } of streaks) {
      if (days < COUNT_OUT_DAYS) continue;
      const missed: IsoDate = Temporal.PlainDate.from(date).add({ days: 1 }).toString();
      if (missed <= latest && !played.has(`${player}|${missed}`)) {
        awards.push({
          player,
          earnedOn: missed,
          detail: `${days}-day streak ended`,
        });
      }
    }
    return awards;
  },
});
