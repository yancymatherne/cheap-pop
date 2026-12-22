import { defineBadge } from "@cheap-pop/core";
import { titleDefenses, titleHistory } from "../belt";

/** Take the belt by a single puzzle: one more won than the champion in the title match. */
export const oneFall = defineBadge({
  id: "one-fall",
  name: "One Fall",
  icon: "☝️",
  rule: "Take the title belt by a single puzzle.",
  kind: "once",
  evaluate(facts) {
    const defenses = new Map(titleDefenses(facts.results).map((day) => [day.date, day]));
    return titleHistory(facts.results).flatMap((reign, index, reigns) => {
      if (reigns[index - 1]?.lostTo !== reign.player) return [];
      const taken = defenses
        .get(reign.from)
        ?.matches.find((one) => one.challenger === reign.player);
      return taken && taken.won - taken.lost === 1
        ? [
            {
              player: reign.player,
              earnedOn: reign.from,
              detail: `took the belt ${taken.won}–${taken.lost}`,
            },
          ]
        : [];
    });
  },
});
