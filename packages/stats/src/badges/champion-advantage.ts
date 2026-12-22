import { defineBadge } from "@cheap-pop/core";
import { titleDefenses } from "../belt";

/**
 * Keep the belt in a title match tied on puzzles won, at any score: a tie goes to the champion,
 * as a champion keeps the belt on a count-out.
 */
export const championAdvantage = defineBadge({
  id: "champion-advantage",
  name: "Champion Advantage",
  icon: "🛡️",
  rule: "Keep the title belt in a tied title match: a tie goes to the champion.",
  kind: "once",
  evaluate: (facts) =>
    titleDefenses(facts.results).flatMap(({ date, champion, matches }) => {
      const tied = matches.find((one) => one.won === one.lost);
      return tied
        ? [
            {
              player: champion,
              earnedOn: date,
              detail: `kept the belt on a ${tied.won}–${tied.lost} tie`,
            },
          ]
        : [];
    }),
});
