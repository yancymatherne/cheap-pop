import { Temporal, defineBadge, type Award, type IsoDate, type PlayerId } from "@cheap-pop/core";
import { standingsByDay, type DayMatch } from "../belt";

/** Different opponents a run must beat. */
export const GAUNTLET_OPPONENTS = 4;

/**
 * Run the gauntlet: on days in a row, win a match against someone you have not beaten yet in the
 * run, without losing a match to anyone you already beat, until 4 different players are beaten.
 * Earned on the day of the fourth.
 */
export const gauntlet = defineBadge({
  id: "gauntlet",
  name: "Gauntlet",
  icon: "🧤",
  rule: "On days in a row, beat a new player each day without losing to one already beaten, until 4 are beaten.",
  kind: "once",
  evaluate(facts) {
    // Each player's matches, day by day.
    const days: { date: IsoDate; matches: Map<PlayerId, DayMatch[]> }[] = [];
    for (const { date, matches } of standingsByDay(facts.results)) {
      days.push({ date, matches: Map.groupBy(matches, (match) => match.player) });
    }
    const awards: Award[] = [];
    const earned = new Set<PlayerId>();
    for (const [start, { matches }] of days.entries()) {
      for (const player of matches.keys()) {
        if (earned.has(player)) continue;
        const beaten = new Set<PlayerId>();
        let previous: IsoDate | undefined;
        for (let at = start; at < days.length; at++) {
          const day = days[at];
          if (!day) break;
          const { date } = day;
          // Days in a row only.
          if (previous && Temporal.PlainDate.from(previous).add({ days: 1 }).toString() !== date) {
            break;
          }
          previous = date;
          const theirs = day.matches.get(player) ?? [];
          if (theirs.some((match) => beaten.has(match.opponent) && match.won < match.lost)) break;
          const fresh = theirs.filter(
            (match) => match.won > match.lost && !beaten.has(match.opponent),
          );
          if (fresh.length === 0) break;
          for (const match of fresh) {
            beaten.add(match.opponent);
          }
          if (beaten.size >= GAUNTLET_OPPONENTS) {
            awards.push({
              player,
              earnedOn: date,
              detail: `beat ${beaten.size} players in ${at - start + 1} days`,
            });
            earned.add(player);
            break;
          }
        }
      }
    }
    return awards;
  },
});
