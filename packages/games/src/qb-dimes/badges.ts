import { defineBadge, tallyAwards, listed, TALLY_TIERS } from "@cheap-pop/core";

/** The game's top title for a day: 950 or more of the five plays' 1,000 points. */
export const HALL_OF_FAME = "Hall of Fame";
/** Picks in one day that earn Picked Apart. */
export const PICKED_APART = 2;

/** A day the game itself titles Hall of Fame, named for the jacket its members get. Tiered. */
export const goldJacket = defineBadge({
  id: "gold-jacket",
  name: "Gold Jacket",
  icon: "🧥",
  rule: `A QB Dimes day the game titles ${HALL_OF_FAME}, a 150.4 rating or better, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter((result) => result.game === "qb-dimes" && result.meta?.title === HALL_OF_FAME),
      (times) => (times === 1 ? `A ${HALL_OF_FAME} day` : `${HALL_OF_FAME}, ${times} times`),
    ),
});

/** Two or more of the day's five throws picked off. */
export const pickedApart = defineBadge({
  id: "picked-apart",
  name: "Picked Apart",
  icon: "🙌",
  rule: `${PICKED_APART} or more picks in one QB Dimes day.`,
  kind: "once",
  evaluate: ({ results }) =>
    results.flatMap((result) => {
      const picks = result.meta?.picks;
      return result.game === "qb-dimes" && typeof picks === "number" && picks >= PICKED_APART
        ? [{ player: result.player, earnedOn: result.date, detail: `${picks} picks` }]
        : [];
    }),
});
