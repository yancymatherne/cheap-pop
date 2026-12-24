import { defineBadge, tallyAwards, listed, TALLY_TIERS, type Result } from "@cheap-pop/core";
import { HOLE_MAX } from "./parse";

/** Holes of the day that landed on the pin. */
const onThePin = (result: Result) =>
  result.rounds?.filter((round) => round.value === HOLE_MAX).length ?? 0;

/**
 * A hole of 100, the pin itself, as the game's own Hole In One. Tiered by days with one: two in
 * a day count once, and all three is the game's Perfect, a badge of its own.
 */
export const holeInOne = defineBadge({
  id: "hole-in-one",
  name: "Hole In One",
  icon: "🏌️",
  rule: `A hole of ${HOLE_MAX} in Closest To The Pin, the player ranked at the pin itself, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter((result) => result.game === "closest-to-the-pin" && onThePin(result) > 0),
      (times) => (times === 1 ? "A hole in one" : `A hole in one, ${times} times`),
    ),
});
