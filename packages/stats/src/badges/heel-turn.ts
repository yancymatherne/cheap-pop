import { defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { standingsByDay, titleHistory } from "../belt";
import { TAG_TEAM_DAYS } from "./tag-team";

/**
 * Turn on your partner: take the belt from a tag team partner, someone you finished first and
 * second with at least 5 times before that day.
 */
export const heelTurn = defineBadge({
  id: "heel-turn",
  name: "Heel Turn",
  icon: "😈",
  rule: "Take the title belt from your tag team partner.",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    const days = standingsByDay(facts.results);
    const awards: Award[] = [];
    for (const { player: champion, to, lostTo } of titleHistory(facts.results)) {
      if (!to || !lostTo) continue;
      const pair = new Set<PlayerId>([champion, lostTo]);
      let together = 0;
      for (const { date, best, runnerUp } of days) {
        if (date > to) break;
        if (best && runnerUp && pair.has(best) && pair.has(runnerUp)) together++;
      }
      if (together < TAG_TEAM_DAYS) continue;
      // The day after the champion's last day is the day the belt changed hands.
      const taken = days.find((day) => day.date > to)?.date;
      if (taken) {
        awards.push({
          player: lostTo,
          earnedOn: taken,
          detail: `took the belt from ${names.get(champion) ?? champion}`,
        });
      }
    }
    return awards;
  },
});
