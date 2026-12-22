import { defineBadge, type IsoDate, type PlayerId } from "@cheap-pop/core";
import { titleDefenses } from "../belt";

/** A title match won by one puzzle on a day only the champion and the challenger played. */
export const cageMatch = defineBadge({
  id: "cage-match",
  name: "Cage Match",
  icon: "🔒",
  rule: "Win a title match by one puzzle on a day only the champion and the challenger played.",
  kind: "once",
  evaluate(facts) {
    const players = new Map<IsoDate, Set<PlayerId>>();
    for (const { date, player } of facts.results) {
      players.set(date, (players.get(date) ?? new Set()).add(player));
    }
    return titleDefenses(facts.results).flatMap(({ date, champion, matches }) => {
      const [only] = matches;
      if (!only || players.get(date)?.size !== 2 || Math.abs(only.won - only.lost) !== 1) return [];
      const challengerWon = only.won > only.lost;
      return [
        {
          player: challengerWon ? only.challenger : champion,
          earnedOn: date,
          detail: challengerWon ? "took the belt by one puzzle" : "kept the belt by one puzzle",
        },
      ];
    });
  },
});
