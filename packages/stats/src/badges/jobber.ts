import { defineBadge, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Days in a row a player must lose. */
export const JOBBER_DAYS = 7;

/**
 * More puzzles lost than won, 7 days in a row that you played (affectionate). Days without a
 * result are skipped; a day you played without a match ends the run.
 */
export const jobber = defineBadge({
  id: "jobber",
  name: "Jobber",
  icon: "🤕",
  rule: "Lose more puzzles than you win, 7 days in a row that you played.",
  kind: "once",
  evaluate(facts) {
    const runs = new Map<PlayerId, number>();
    return standingsByDay(facts.results).flatMap(({ date, players, standings }) =>
      players.flatMap((player) => {
        const mine = standings.find((standing) => standing.player === player);
        const run = mine && mine.lost > mine.won ? (runs.get(player) ?? 0) + 1 : 0;
        runs.set(player, run);
        return run === JOBBER_DAYS
          ? [{ player, earnedOn: date, detail: `${JOBBER_DAYS} days in a row` }]
          : [];
      }),
    );
  },
});
