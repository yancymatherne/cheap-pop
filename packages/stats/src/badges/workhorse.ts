import { defineBadge, listed } from "@cheap-pop/core";
import { streakDays } from "../streaks";

/** Streak lengths, in days, for each tier. */
export const WORKHORSE_TIERS: readonly number[] = [7, 30, 100, 200];

/** Works every night: a result on 7, 30, 100 and 200 days in a row. */
export const workhorse = defineBadge({
  id: "workhorse",
  name: "Workhorse",
  icon: "🐴",
  rule: `A result on days in a row, tiers at ${listed(WORKHORSE_TIERS)} days.`,
  kind: "tiered",
  evaluate: (facts) =>
    streakDays(facts.results).flatMap(({ player, date, days }) => {
      const tier = WORKHORSE_TIERS.indexOf(days) + 1;
      return tier > 0 ? [{ player, earnedOn: date, tier, detail: `${days}-day streak` }] : [];
    }),
});
