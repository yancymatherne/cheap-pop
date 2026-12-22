import { defineBadge, type Award } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Days the same two must finish first and second. */
export const TAG_TEAM_DAYS = 5;

/** The same two players first and second in a day's standings 5 times; both earn it. */
export const tagTeam = defineBadge({
  id: "tag-team",
  name: "Tag Team",
  icon: "🤝",
  rule: "Finish first and second on the same day as one other player, 5 times; both earn it.",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    const name = (id: string) => names.get(id) ?? id;
    const days = new Map<string, number>();
    const awards: Award[] = [];
    for (const { date, best, runnerUp } of standingsByDay(facts.results)) {
      if (!best || !runnerUp) continue;
      const key = [best, runnerUp].toSorted().join("|");
      const together = (days.get(key) ?? 0) + 1;
      days.set(key, together);
      if (together === TAG_TEAM_DAYS) {
        awards.push({ player: best, earnedOn: date, detail: `with ${name(runnerUp)}` });
        awards.push({ player: runnerUp, earnedOn: date, detail: `with ${name(best)}` });
      }
    }
    return awards;
  },
});
