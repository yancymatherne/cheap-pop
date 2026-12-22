import { count, defineBadge, type PlayerId, listed } from "@cheap-pop/core";
import { contenderHistory } from "../contender";

/** Days as number one contender for each tier. */
export const TOP_CONTENDER_TIERS: readonly number[] = [3, 30, 100, 200];

/** One step below the main event: days as number one contender, earned the day each tier is reached. */
export const topContender = defineBadge({
  // The ID is from the badge's first name, Mid-Carder, kept so awards already earned stay.
  id: "mid-carder",
  name: "Top Contender",
  icon: "🥈",
  rule: `Days as number one contender, tiers at ${listed(TOP_CONTENDER_TIERS)} days.`,
  kind: "tiered",
  evaluate(facts) {
    const days = new Map<PlayerId, number>();
    return contenderHistory(facts.results).flatMap(({ player, date }) => {
      const held = (days.get(player) ?? 0) + 1;
      days.set(player, held);
      const tier = TOP_CONTENDER_TIERS.indexOf(held) + 1;
      return tier > 0
        ? [
            {
              player,
              earnedOn: date,
              tier,
              detail: `${count(held, "day")} as number one contender`,
            },
          ]
        : [];
    });
  },
});
