import { count, defineBadge } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Opponents the day's best must have had a match with. */
export const SQUASH_MATCH_OPPONENTS = 2;

/** The day's best without losing a single shared puzzle, against at least 2 opponents. */
export const squashMatch = defineBadge({
  id: "squash-match",
  name: "Squash Match",
  icon: "💥",
  rule: "The day's best without losing a shared puzzle, against at least 2 players.",
  kind: "once",
  evaluate: (facts) =>
    standingsByDay(facts.results).flatMap(({ date, standings, best }) => {
      const mine = standings.find((standing) => standing.player === best);
      return mine && mine.lost === 0 && mine.opponents >= SQUASH_MATCH_OPPONENTS
        ? [
            {
              player: mine.player,
              earnedOn: date,
              detail: `${count(mine.won, "puzzle")} won, none lost`,
            },
          ]
        : [];
    }),
});
