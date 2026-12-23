import { defineBadge } from "@cheap-pop/core";

/** A clue solved with every hint and every letter taken. */
export const spelledOut = defineBadge({
  id: "spelled-out",
  name: "Spelled Out",
  icon: "🔡",
  rule: "A Minute Cryptic solved with every hint and every letter taken.",
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      const slots = result.meta?.slots;
      return result.game === "minute-cryptic" &&
        typeof slots === "number" &&
        slots > 0 &&
        result.hints === slots
        ? [{ player: result.player, earnedOn: result.date, detail: `All ${slots} taken` }]
        : [];
    }),
});
