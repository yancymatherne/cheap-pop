import { defineBadge, tallyAwards, listed, TALLY_TIERS } from "@cheap-pop/core";
import { ONE_IN_A_KRILLION } from "./parse";

/** The best tier seen so far: 85 of a prompt's 100. */
const LANTERN = "🏮";

/** Two lanterns, the best answers seen, in one puzzle. */
export const twoLanterns = defineBadge({
  id: "two-lanterns",
  name: "Two Lanterns",
  icon: LANTERN,
  rule: "Two lanterns, the best answers, in one Krillion.",
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      if (result.game !== "krillion") return [];
      const lanterns = result.rounds?.filter((round) => round.tier === LANTERN).length ?? 0;
      return lanterns >= 2
        ? [{ player: result.player, earnedOn: result.date, detail: `${lanterns} lanterns` }]
        : [];
    }),
});

/** The rarest answer, the gem: a prompt scoring 100, the most it can. Counted to the usual tiers. */
export const oneInAKrillion = defineBadge({
  id: "one-in-a-krillion",
  name: "One in a Krillion",
  icon: "💎",
  rule: `A Krillion prompt scoring 100, the gem, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(
        (result) =>
          result.game === "krillion" &&
          result.rounds?.some((round) => round.tier === ONE_IN_A_KRILLION),
      ),
      (times) => (times === 1 ? "A 🌟 answer, worth 100" : `A 🌟 answer, ${times} times`),
    ),
});
