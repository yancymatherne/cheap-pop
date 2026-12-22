import { defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";
import { periodKey } from "../periods";

/** Different players to beat in a month. */
export const OPEN_CHALLENGE_PLAYERS = 3;

/** All comers: win matches against 3 different players in a month, earned on the day of the third. */
export const openChallenge = defineBadge({
  id: "open-challenge",
  name: "Open Challenge",
  icon: "📣",
  rule: "Win matches against 3 different players in a month.",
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
        if (theirs.size === OPEN_CHALLENGE_PLAYERS) {
          awards.push({ player, earnedOn: date, detail: `beat ${theirs.size} players in a month` });
        }
      }
    }
    return awards;
  },
});
