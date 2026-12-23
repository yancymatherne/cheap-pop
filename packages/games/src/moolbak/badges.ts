import { defineBadge } from "@cheap-pop/core";

/** The shallowest a daily mine ends: six answers, the most it can take. */
export const ROCK_BOTTOM_DEPTH = 50;

/** A mine that took every answer it could. */
export const rockBottom = defineBadge({
  id: "rock-bottom",
  name: "Rock Bottom",
  icon: "🪨",
  rule: `A Moolbak mine that ends at ${ROCK_BOTTOM_DEPTH} m, six answers, the shallowest a mine can end.`,
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      const depth = result.meta?.depth;
      return result.game === "moolbak" && typeof depth === "number" && depth <= ROCK_BOTTOM_DEPTH
        ? [{ player: result.player, earnedOn: result.date, detail: `${depth} m` }]
        : [];
    }),
});
