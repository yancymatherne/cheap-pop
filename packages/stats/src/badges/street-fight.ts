import { count, defineBadge, type Award } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Opponents a day needs. */
export const STREET_FIGHT_OPPONENTS = 3;

/** Win a match against every opponent on a day, at least 3 of them. */
export const streetFight = defineBadge({
  id: "street-fight",
  name: "Street Fight",
  icon: "🥊",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    for (const { date, matches } of standingsByDay(facts.results)) {
      for (const [player, theirs] of Map.groupBy(matches, (one) => one.player)) {
        if (theirs.length >= STREET_FIGHT_OPPONENTS && theirs.every((one) => one.won > one.lost)) {
          awards.push({
            player,
            earnedOn: date,
            detail: `beat ${count(theirs.length, "opponent")}`,
          });
        }
      }
    }
    return awards;
  },
});
