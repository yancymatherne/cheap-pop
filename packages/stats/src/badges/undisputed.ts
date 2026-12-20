import { Temporal, defineBadge } from "@cheap-pop/core";
import { titleHistory } from "../belt";
import { latestDate } from "../periods";

/** Days a reign must last. */
export const UNDISPUTED_DAYS = 28;

/** A belt badge: hold the belt 4 straight weeks, earned the day the reign reaches 28 days. */
export const undisputed = defineBadge({
  id: "undisputed",
  name: "Undisputed",
  icon: "👑",
  kind: "once",
  evaluate(facts) {
    const latest = latestDate(facts.results);
    return titleHistory(facts.results).flatMap((reign) => {
      const reached = Temporal.PlainDate.from(reign.from)
        .add({ days: UNDISPUTED_DAYS - 1 })
        .toString();
      return reached <= (reign.to ?? latest)
        ? [{ player: reign.player, earnedOn: reached, detail: `${UNDISPUTED_DAYS}-day reign` }]
        : [];
    });
  },
});
