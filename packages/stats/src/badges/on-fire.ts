import { defineBadge } from "@cheap-pop/core";
import { streakDays } from "../streaks";

/** Streak lengths, in days, for each tier. */
export const ON_FIRE_TIERS: readonly number[] = [7, 30, 100];

/** A streak badge: a result on 7, 30 and 100 days in a row. */
export const onFire = defineBadge({
  id: "on-fire",
  name: "On Fire",
  icon: "🔥",
  kind: "tiered",
  evaluate: (facts) =>
    streakDays(facts.results).flatMap(({ player, date, days }) => {
      const tier = ON_FIRE_TIERS.indexOf(days) + 1;
      return tier > 0 ? [{ player, earnedOn: date, tier, detail: `${days}-day streak` }] : [];
    }),
});
