import { Temporal, defineBadge, type Award } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Win a match against someone the day after they won one against you. */
export const grudgeMatch = defineBadge({
  id: "grudge-match",
  name: "Grudge Match",
  icon: "😤",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    const awards: Award[] = [];
    let yesterday = { date: "", beat: new Set<string>() };
    for (const { date, matches } of standingsByDay(facts.results)) {
      const nextDay =
        Temporal.PlainDate.from(date).subtract({ days: 1 }).toString() === yesterday.date;
      const beat = new Set<string>();
      for (const { player, opponent, won, lost } of matches) {
        if (won <= lost) continue;
        beat.add(`${player}|${opponent}`);
        if (nextDay && yesterday.beat.has(`${opponent}|${player}`)) {
          awards.push({
            player,
            earnedOn: date,
            detail: `beat ${names.get(opponent) ?? opponent} back`,
          });
        }
      }
      yesterday = { date, beat };
    }
    return awards;
  },
});
