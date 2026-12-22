import { defineGame } from "../define";
import { outOf } from "../points";
import { QUESTIONS, parse, type CatfishingMeta } from "./parse";

/** Each answer's share of a question: 🐈 right, 🥚 half right, 🐟 wrong. */
const ANSWER_POINTS: Record<string, number> = { "🐈": 100, "🥚": 50, "🐟": 0 };

/**
 * Higher is better: questions right out of 10, a half-right answer (🥚) counting half.
 * Points are the score out of 10 (ADR-004). Perfect is 10/10.
 */
export default defineGame<CatfishingMeta>({
  id: "catfishing",
  name: "catfishing.net",
  icon: "🐈",
  url: "https://catfishing.net",
  tags: ["trivia", "score", "rounds"],
  puzzle: { kind: "numbered", epoch: "2024-06-24", epochNumber: 1 },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.score ?? 0, QUESTIONS) },
  score: { label: "score", max: QUESTIONS, of: (result) => result.meta?.score },
  rounds: {
    name: "Question",
    measure: "Answered right, as a percentage",
    of: (round) => ANSWER_POINTS[round.tier ?? ""],
  },
});
