import { defineBadge, type Award } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** The roll-up upset: win a match against the day's best. */
export const smallPackage = defineBadge({
  id: "small-package",
  name: "Small Package",
  icon: "🌯",
  rule: "The upset: win a match against the day's best.",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    const awards: Award[] = [];
    for (const { date, best, matches } of standingsByDay(facts.results)) {
      for (const { player, opponent, won, lost } of matches) {
        if (opponent === best && won > lost) {
          awards.push({
            player,
            earnedOn: date,
            detail: `beat ${names.get(opponent) ?? opponent}, the day's best`,
          });
        }
      }
    }
    return awards;
  },
});
