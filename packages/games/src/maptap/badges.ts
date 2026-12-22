import { defineBadge } from "@cheap-pop/core";
import { ROUND_WEIGHTS } from "./parse";

/** The rounds that count the most toward the score: the last two, triple. */
const HEAVIEST = Math.max(...ROUND_WEIGHTS);

/** A perfect 100 on a round that counts triple. */
export const sharpshooter = defineBadge({
  // The ID is from the badge's first name, Bullseye, kept so awards already earned stay.
  id: "bullseye",
  name: "Sharpshooter",
  icon: "🎯",
  rule: "100 on one of MapTap's last two rounds, which count triple.",
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      if (result.game !== "maptap") return [];
      const round = result.rounds?.findIndex(
        ({ value, max }, index) =>
          ROUND_WEIGHTS[index] === HEAVIEST && value !== undefined && value === max,
      );
      return round === undefined || round < 0
        ? []
        : [{ player: result.player, earnedOn: result.date, detail: `100 on round ${round + 1}` }];
    }),
});
