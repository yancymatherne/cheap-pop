import { defineBadge } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** The day's best while playing fewer puzzles than everyone else with a match that day. */
export const handicapMatch = defineBadge({
  id: "handicap-match",
  name: "Handicap Match",
  icon: "🦿",
  rule: "The day's best on fewer puzzles than everyone you beat.",
  kind: "once",
  evaluate: (facts) =>
    standingsByDay(facts.results).flatMap(({ date, standings, best }) => {
      const mine = standings.find((one) => one.player === best);
      const others = standings.filter((one) => one !== mine);
      return mine && others.length > 0 && others.every((one) => one.puzzles > mine.puzzles)
        ? [{ player: mine.player, earnedOn: date, detail: `best on ${mine.puzzles} puzzles` }]
        : [];
    }),
});
