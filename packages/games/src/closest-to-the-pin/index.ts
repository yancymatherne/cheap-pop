import { holeInOne } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { HOLES, MAX, parse, type ClosestToThePinMeta } from "./parse";

/**
 * Higher is better: the day's total out of 300. Points are the total out of 300 (ADR-004), so
 * 166 is 55 and 113 is 38. Perfect is 300, every pin hit. Every day ends with a total, so it
 * can't be failed; a botch is a total under 120.
 */
export default defineGame<ClosestToThePinMeta>({
  id: "closest-to-the-pin",
  name: "Closest To The Pin",
  icon: "⛳",
  url: "https://closest2thepin.app",
  tags: ["sports", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.score ?? 0, MAX) },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  rounds: {
    name: "Hole",
    labels: HOLES,
    measure: "Average points out of 100",
    of: (round) => round.value,
  },
  badges: [holeInOne],
});
