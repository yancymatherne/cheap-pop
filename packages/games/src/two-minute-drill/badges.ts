import { defineBadge, tallyAwards, listed, TALLY_TIERS } from "@cheap-pop/core";

/** A drive called better than the real coach called it. Tiered. */
export const outcoached = defineBadge({
  id: "outcoached",
  name: "Outcoached",
  icon: "🎧",
  rule: `A Two-Minute Drill result better than the real coach's on that drive, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(
        (result) => result.game === "two-minute-drill" && result.meta?.beatCoach === true,
      ),
      (times) => (times === 1 ? "Beat the real coach" : `Beat the real coach ${times} times`),
    ),
});
