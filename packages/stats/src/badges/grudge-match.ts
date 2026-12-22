import { defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";
import { clearLeader } from "../leader";
import { periodKey, previousPeriod } from "../periods";

/** Matches a rival must have won against you in the month. */
export const GRUDGE_MATCH_WINS = 3;

/** Win a match against the player who beat you in the most matches last month, at least 3. */
export const grudgeMatch = defineBadge({
  id: "grudge-match",
  name: "Grudge Match",
  icon: "😤",
  rule: "Beat the player who beat you most last month, at least 3 times.",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    // For each month and player, how many matches each opponent won against them.
    const beatenBy = new Map<string, Map<PlayerId, number>>();
    const awards: Award[] = [];
    for (const { date, matches } of standingsByDay(facts.results)) {
      const month = periodKey("month", date);
      const lastMonth = previousPeriod("month", month);
      for (const { player: winner, opponent: loser, won, lost } of matches) {
        if (won <= lost) continue;
        const key = `${month}|${loser}`;
        const theirs = beatenBy.get(key) ?? new Map<PlayerId, number>();
        theirs.set(winner, (theirs.get(winner) ?? 0) + 1);
        beatenBy.set(key, theirs);
        const rival = clearLeader(beatenBy.get(`${lastMonth}|${winner}`) ?? [], GRUDGE_MATCH_WINS);
        if (rival === loser) {
          awards.push({
            player: winner,
            earnedOn: date,
            detail: `beat ${names.get(loser) ?? loser}`,
          });
        }
      }
    }
    return awards;
  },
});
