import { count, defineBadge, type PlayerId, listed } from "@cheap-pop/core";
import { titleHistory } from "../belt";

/** Reigns as champion for each tier. */
export const MAIN_EVENTER_TIERS: readonly number[] = [1, 5, 20, 50];

/** A belt badge: champion 1, 5, 20 and 50 times, earned the day each reign starts. */
export const mainEventer = defineBadge({
  id: "main-eventer",
  name: "Main Eventer",
  icon: "🤼",
  rule: `Hold the title belt, tiers at ${listed(MAIN_EVENTER_TIERS)} reigns.`,
  kind: "tiered",
  evaluate(facts) {
    const reigns = new Map<PlayerId, number>();
    return titleHistory(facts.results).flatMap((reign) => {
      const held = (reigns.get(reign.player) ?? 0) + 1;
      reigns.set(reign.player, held);
      const tier = MAIN_EVENTER_TIERS.indexOf(held) + 1;
      return tier > 0
        ? [{ player: reign.player, earnedOn: reign.from, tier, detail: count(held, "reign") }]
        : [];
    });
  },
});
