import { goldJacket, pickedApart } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { PERFECT_RATING, parse, type QbDimesMeta } from "./parse";

/**
 * Higher is better: the game's number is the day's passer rating. Points are the rating out of
 * 158.3 (ADR-004), so 119.8 is 76 and 53.0 is 33. Perfect is 158.3. Every day ends with a rating,
 * so it can't be failed; a botch is a rating under about 63.3.
 */
export default defineGame<QbDimesMeta>({
  id: "qb-dimes",
  name: "QB Dimes",
  icon: "🪙",
  url: "https://qbdimes.io",
  tags: ["sports", "score"],
  puzzle: { kind: "numbered", epoch: "2026-12-08", epochNumber: 1 },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.rating ?? 0, PERFECT_RATING) },
  score: {
    label: "passer rating",
    max: PERFECT_RATING,
    of: (result) => result.meta?.rating,
  },
  badges: [goldJacket, pickedApart],
});
