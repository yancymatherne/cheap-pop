import { Temporal, defineBadge } from "@cheap-pop/core";
import { returns } from "./surprise-return";

/** The first days back that count, from the return. */
export const COMEBACK_TOUR_WINDOW = 7;
/** Days in the window that need enough results. */
export const COMEBACK_TOUR_DAYS = 5;
/** Results a day needs to count. */
export const COMEBACK_TOUR_RESULTS = 3;

/** After a Surprise Return, at least 3 results a day on 5 of your first 7 days back. */
export const comebackTour = defineBadge({
  id: "comeback-tour",
  name: "Comeback Tour",
  icon: "🚌",
  rule: "After a Surprise Return, 3 or more results a day on 5 of your first 7 days back.",
  kind: "once",
  evaluate(facts) {
    const perDay = Map.groupBy(facts.results, (result) => `${result.player}|${result.date}`);
    return returns(facts.results).flatMap(({ player, date }) => {
      let full = 0;
      for (let day = 0; day < COMEBACK_TOUR_WINDOW; day += 1) {
        const on = Temporal.PlainDate.from(date).add({ days: day }).toString();
        if ((perDay.get(`${player}|${on}`)?.length ?? 0) < COMEBACK_TOUR_RESULTS) continue;
        full += 1;
        if (full === COMEBACK_TOUR_DAYS) {
          return [{ player, earnedOn: on, detail: `${full} of ${COMEBACK_TOUR_WINDOW} days back` }];
        }
      }
      return [];
    });
  },
});
