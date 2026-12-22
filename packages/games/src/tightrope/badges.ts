import { defineBadge, tallyAwards, type Result, listed, TALLY_TIERS } from "@cheap-pop/core";
import { QUESTIONS } from "./parse";

/** Points a question, on average, out of the most a question can score (300). */
export const FASTEST_PER_QUESTION = 250;

/** Questions answered right. */
const rightAnswers = (result: Result) =>
  result.rounds?.filter((round) => round.tier === "✅").length ?? 0;

/** Whether a result is all nine right, averaging at least {@link FASTEST_PER_QUESTION}. */
const fast = (result: Result) => {
  const score = result.meta?.score;
  return (
    result.game === "tightrope" &&
    rightAnswers(result) === QUESTIONS &&
    typeof score === "number" &&
    score >= FASTEST_PER_QUESTION * QUESTIONS
  );
};

/**
 * All nine right, and fast: a question's points fall as its timer runs, so a high average a
 * question means quick answers. Counted to the usual tiers.
 */
export const fastestOnTheWire = defineBadge({
  id: "fastest-on-the-wire",
  name: "Fastest on the Wire",
  icon: "⚡",
  rule: `All nine right in Tightrope at ${FASTEST_PER_QUESTION} points or more a question, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(fast),
      (times) =>
        `All nine right, ${FASTEST_PER_QUESTION}+ points a question${times === 1 ? "" : `, ${times} times`}`,
    ),
});
