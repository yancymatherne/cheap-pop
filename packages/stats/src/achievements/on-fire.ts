import { Temporal, defineAchievement, type IsoDate, type PlayerId } from "@cheap-pop/core";

/** Streak lengths, in days, for each tier. */
export const ON_FIRE_TIERS: readonly number[] = [7, 30, 100];

/** A streak badge: a result on 7, 30 and 100 days in a row. */
export const onFire = defineAchievement({
  id: "on-fire",
  name: "On Fire",
  icon: "🔥",
  kind: "tiered",
  evaluate(facts) {
    const dates = new Map<PlayerId, Set<IsoDate>>();
    for (const result of facts.results) {
      const theirs = dates.get(result.player) ?? new Set();
      dates.set(result.player, theirs.add(result.date));
    }
    return [...dates].flatMap(([player, played]) => {
      const days = [...played].toSorted();
      const awards = [];
      let run = 0;
      for (const [index, date] of days.entries()) {
        const previous = days[index - 1];
        const next = previous && Temporal.PlainDate.from(previous).add({ days: 1 }).toString();
        run = next === date ? run + 1 : 1;
        const tier = ON_FIRE_TIERS.indexOf(run) + 1;
        if (tier > 0) awards.push({ player, earnedOn: date, tier, detail: `${run}-day streak` });
      }
      return awards;
    });
  },
});
