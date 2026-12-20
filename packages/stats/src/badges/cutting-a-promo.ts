import {
  Temporal,
  compareText,
  count,
  defineBadge,
  type Award,
  type PlayerId,
} from "@cheap-pop/core";
import { clearLeader } from "../leader";
import { latestDate, periodKey } from "../periods";

/** Weeks with the most messages for each tier, the same steps as Cream of the Crop. */
export const CUTTING_A_PROMO_TIERS: readonly number[] = [1, 5, 20];

/**
 * Most chat messages in a week, Monday to Sunday, at 1, 5 and 20 weeks. A week counts on its
 * Sunday once it is over, and for nobody on a tie.
 */
export const cuttingAPromo = defineBadge({
  id: "cutting-a-promo",
  name: "Cutting a Promo",
  icon: "🎤",
  kind: "tiered",
  evaluate(facts) {
    const latest = [latestDate(facts.results), latestDate(facts.chatDays)].toSorted().at(-1)!;
    const weeks = Map.groupBy(facts.chatDays, (day) => periodKey("week", day.date));
    const won = new Map<PlayerId, number>();
    const awards: Award[] = [];
    for (const [monday, days] of [...weeks].toSorted(([a], [b]) => compareText(a, b))) {
      const sunday = Temporal.PlainDate.from(monday).add({ days: 6 }).toString();
      if (sunday >= latest) continue;
      const messages = new Map<PlayerId, number>();
      for (const day of days) {
        messages.set(day.player, (messages.get(day.player) ?? 0) + day.messages);
      }
      const leader = clearLeader(messages);
      if (!leader) continue;
      const weeksWon = (won.get(leader) ?? 0) + 1;
      won.set(leader, weeksWon);
      const tier = CUTTING_A_PROMO_TIERS.indexOf(weeksWon) + 1;
      if (tier > 0) {
        awards.push({
          player: leader,
          earnedOn: sunday,
          tier,
          detail: `most messages in ${count(weeksWon, "week")}`,
        });
      }
    }
    return awards;
  },
});
