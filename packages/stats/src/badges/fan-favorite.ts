import { defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";
import { periodKey } from "../periods";

/** Different players to beat in a month. */
export const FAN_FAVORITE_PLAYERS = 3;

/** Win matches against 3 different players in a month, earned on the day of the third. */
export const fanFavorite = defineBadge({
  id: "fan-favorite",
  name: "Fan Favorite",
  icon: "📣",
  kind: "once",
  evaluate(facts) {
    const beaten = new Map<string, Set<PlayerId>>();
    const awards: Award[] = [];
    for (const { date, matches } of standingsByDay(facts.results)) {
      for (const { player, opponent, won, lost } of matches) {
        if (won <= lost) continue;
        const key = `${periodKey("month", date)}|${player}`;
        const theirs = beaten.get(key) ?? new Set<PlayerId>();
        if (theirs.has(opponent)) continue;
        theirs.add(opponent);
        beaten.set(key, theirs);
        if (theirs.size === FAN_FAVORITE_PLAYERS) {
          awards.push({ player, earnedOn: date, detail: `beat ${theirs.size} players in a month` });
        }
      }
    }
    return awards;
  },
});
