import { defineBadge, tallyAwards, type Result, listed, TALLY_TIERS } from "@cheap-pop/core";

/** The colours of the groups a result found, in the order found. */
const groupOrder = (result: Result): string[] => {
  const order = result.meta?.groupOrder;
  return Array.isArray(order) ? order.map(String) : [];
};

const solvedConnections = (results: readonly Result[]) =>
  results.filter((result) => result.game === "connections" && result.solved);

/** Purple is the hardest group: finding it first and still solving is the flex. */
export const purpleFirst = defineBadge({
  id: "purple-first",
  name: "Purple First",
  icon: "🟪",
  rule: `Find purple first in Connections and solve, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      solvedConnections(results).filter((result) => groupOrder(result)[0] === "purple"),
      (times) => (times === 1 ? "Found purple first and solved" : `Purple first ${times} times`),
    ),
});

/** The groups from hardest to easiest. */
const HARDEST_FIRST = ["purple", "blue", "green", "yellow"];

/** Find every group in reverse order of difficulty: purple, blue, green, then yellow. */
export const reversal = defineBadge({
  // The ID is from the badge's first name, Card in Reverse, kept so awards already earned stay.
  id: "card-in-reverse",
  name: "Reversal",
  icon: "🔄",
  rule: "Solve Connections purple, blue, green, then yellow.",
  kind: "once",
  evaluate: ({ results }) =>
    solvedConnections(results).flatMap((result) =>
      groupOrder(result).join() === HARDEST_FIRST.join()
        ? [{ player: result.player, earnedOn: result.date, detail: "Purple, blue, green, yellow" }]
        : [],
    ),
});
