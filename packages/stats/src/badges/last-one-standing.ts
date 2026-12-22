import { defineBadge, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Players a day needs, so the first days, with few players yet, do not count. */
export const LAST_ONE_STANDING_PLAYERS = 5;

/** The day's best on a day every player so far posted a result, at least 5 of them. */
export const lastOneStanding = defineBadge({
  id: "last-one-standing",
  name: "Last One Standing",
  icon: "🧍",
  rule: "The day's best on a day every player posted a result, at least 5 of them.",
  kind: "once",
  evaluate(facts) {
    const everyone = new Set<PlayerId>();
    return standingsByDay(facts.results).flatMap(({ date, players, best }) => {
      for (const player of players) everyone.add(player);
      const full = players.length === everyone.size && players.length >= LAST_ONE_STANDING_PLAYERS;
      return full && best
        ? [{ player: best, earnedOn: date, detail: `best of ${players.length}` }]
        : [];
    });
  },
});
