import { fastestOnTheWire } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { QUESTIONS, QUESTION_MAX, parse, type TightropeMeta } from "./parse";

/**
 * Nine questions, each worth up to an assumed 300 points that fall as the 15-second timer
 * runs, so the most is 2,700. The best score seen is 2,440. Points are the score out of
 * 2,700, at most 100 (ADR-004); losing the game (three 💔) keeps its score and is a botch.
 */
const MAX = QUESTIONS * QUESTION_MAX;

export default defineGame<TightropeMeta>({
  id: "tightrope",
  name: "Tightrope",
  icon: "🎪",
  url: "https://www.britannica.com/quiz/tightrope",
  tags: ["trivia", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  parse,
  points: { version: 3, of: (share) => outOf(share.meta?.score ?? 0, MAX) },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  rounds: {
    name: "Question",
    measure: "Answered right, as a percentage",
    of: (round) => ({ "✅": 100, "💔": 0 })[round.tier ?? ""],
  },
  badges: [fastestOnTheWire],
});
