import { defineBadge, tallyAwards, listed, TALLY_TIERS } from "@cheap-pop/core";
import { HOUSE_CALL } from "./parse";

/** A House Call, the game's own name for a touchdown from wherever the ball was. Tiered. */
export const houseCall = defineBadge({
  id: "house-call",
  name: "House Call",
  icon: "🏠",
  rule: `A No-Huddle snap the game calls a House Call, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(
        (result) =>
          result.game === "no-huddle" &&
          typeof result.meta?.houseCalls === "number" &&
          result.meta.houseCalls > 0,
      ),
      (times) => (times === 1 ? `A ${HOUSE_CALL} House Call` : `A House Call, ${times} times`),
    ),
});

/** A drive that went nowhere: no yards gained, or yards lost. */
export const gooseEgg = defineBadge({
  id: "goose-egg",
  name: "Goose Egg",
  icon: "🥚",
  rule: "A No-Huddle drive for 0 net yards or fewer.",
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      const yards = result.meta?.yards;
      return result.game === "no-huddle" && typeof yards === "number" && yards <= 0
        ? [{ player: result.player, earnedOn: result.date, detail: `${yards} net yards` }]
        : [];
    }),
});
