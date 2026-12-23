import { defineGame } from "../define";
import { outOf } from "../points";
import { generationalTalent, quickCount } from "./badges";
import { QUESTIONS, parse, type KabloomMeta } from "./parse";

/**
 * Each question by its climb mark: right (⭐ a rare answer, 🔥, 🧗, or 🟩 in the early shares),
 * or where time ran out.
 */
const MARK_POINTS: Record<string, number> = { "⭐": 100, "🔥": 100, "🧗": 100, "🟩": 100, "🌋": 0 };

/**
 * Higher is better: questions answered before time ran out, out of 8. Points are the score
 * out of 8 (ADR-004). Reaching the top, 8/8, is solved and perfect at once; a climb short of
 * it is a fail, and so a botch, whatever its score. A question not reached (☁️) is left out of
 * its question's chart, not counted as wrong.
 */
export default defineGame<KabloomMeta>({
  id: "kabloom",
  name: "Kabloom",
  icon: "🌋",
  url: "https://kabloom.io",
  tags: ["trivia", "score", "rounds"],
  puzzle: { kind: "numbered", epoch: "2026-10-26", epochNumber: 1 },
  better: "higher",
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.score ?? 0, QUESTIONS) },
  score: { label: "score", max: QUESTIONS, of: (result) => result.meta?.score },
  rounds: {
    name: "Question",
    measure: "Answered right, as a percentage of those who reached it",
    of: (round) => MARK_POINTS[round.tier ?? ""],
  },
  badges: [quickCount, generationalTalent],
});
