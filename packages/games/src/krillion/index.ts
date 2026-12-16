import { defineGame } from "../define";
import { outOf } from "../points";
import { PROMPTS, parse, type KrillionMeta } from "./parse";

const MAX = PROMPTS * 100;

/** Each tier's points (research/07). One in a Krillion (100) is left out: its emoji is not known. */
const TIER_POINTS: Record<string, number> = {
  "🏮": 85,
  "🦑": 60,
  "🐟": 30,
  "🤡": 15,
  "🫧": 10,
  "⬛": 0,
};

/**
 * Higher is better: the total out of 700. Points are the total out of 700 (ADR-004). Perfect is 700
 * (every answer in the top tier).
 */
export default defineGame<KrillionMeta>({
  id: "krillion",
  name: "Krillion",
  url: "https://krillion.io",
  tags: ["words", "score", "rounds"],
  puzzle: { kind: "numbered", epoch: "2026-07-16", epochNumber: 1 },
  better: "higher",
  parse,
  points: { version: 3, of: (share) => outOf(share.meta?.score ?? 0, MAX) },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  rounds: {
    name: "Prompt",
    measure: "Average points out of 100",
    of: (round) => TIER_POINTS[round.tier ?? ""],
  },
});
