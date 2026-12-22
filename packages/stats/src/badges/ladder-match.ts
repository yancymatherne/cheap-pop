import { Temporal, defineBadge } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Last in a day's puzzles won minus lost, then the day's best the next day. */
export const ladderMatch = defineBadge({
  id: "ladder-match",
  name: "Ladder Match",
  icon: "🪜",
  rule: "Last on one day, the day's best the next.",
  kind: "once",
  evaluate(facts) {
    const days = standingsByDay(facts.results);
    return days.flatMap(({ date, best }, index) => {
      const before = days[index - 1];
      const nextDay =
        before && Temporal.PlainDate.from(before.date).add({ days: 1 }).toString() === date;
      return nextDay && best && before.last === best
        ? [{ player: best, earnedOn: date, detail: "last to first" }]
        : [];
    });
  },
});
