import { compareText, defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { match, puzzleDays } from "../belt";
import { clearLeader } from "../leader";
import { periodKey, previousPeriod } from "../periods";

/** Matches a rival must have won against you in the month. */
export const HEEL_TURN_WINS = 3;

/** Win a match against the player who beat you in the most matches last month, at least 3. */
export const heelTurn = defineBadge({
  id: "heel-turn",
  name: "Heel Turn",
  icon: "😈",
  kind: "once",
  evaluate(facts) {
    const names = new Map(facts.context.players.map((player) => [player.id, player.name]));
    // For each month and player, how many matches each opponent won against them.
    const beatenBy = new Map<string, Map<PlayerId, number>>();
    const awards: Award[] = [];
    for (const [date, day] of [...puzzleDays(facts.results)].toSorted(([a], [b]) =>
      compareText(a, b),
    )) {
      const month = periodKey("month", date);
      const lastMonth = previousPeriod("month", month);
      for (const winner of day.keys()) {
        for (const loser of day.keys()) {
          const one = winner === loser ? undefined : match(day, winner, loser);
          if (!one || one.won <= one.lost) continue;
          const key = `${month}|${loser}`;
          const theirs = beatenBy.get(key) ?? new Map<PlayerId, number>();
          theirs.set(winner, (theirs.get(winner) ?? 0) + 1);
          beatenBy.set(key, theirs);
          const rival = clearLeader(beatenBy.get(`${lastMonth}|${winner}`) ?? [], HEEL_TURN_WINS);
          if (rival === loser) {
            awards.push({
              player: winner,
              earnedOn: date,
              detail: `beat ${names.get(loser) ?? loser}`,
            });
          }
        }
      }
    }
    return awards;
  },
});
