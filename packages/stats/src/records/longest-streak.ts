import { count, defineRecord } from "@cheap-pop/core";
import { streakDays } from "../streaks";

/** The most days in a row with a result. Each day a streak grows is an entry. */
export const longestStreak = defineRecord({
  id: "longest-streak",
  label: "Longest daily streak",
  better: "higher",
  format: (days) => count(days, "day"),
  candidates: (facts) =>
    streakDays(facts.results).map(({ player, date, days }) => ({ player, date, value: days })),
});
