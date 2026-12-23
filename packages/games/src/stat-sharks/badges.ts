import { defineBadge } from "@cheap-pop/core";

/** 0/10: wrong on the very first pick. */
export const sharkBait = defineBadge({
  id: "shark-bait",
  name: "Shark Bait",
  icon: "🎣",
  rule: "A Stat Sharks 0/10, wrong on the very first pick.",
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) =>
      result.game === "stat-sharks" && result.meta?.score === 0
        ? [{ player: result.player, earnedOn: result.date, detail: "0/10" }]
        : [],
    ),
});
