import { defineGame } from "../define";
import { calibrated } from "../points";
import { PROMPTS, parse, type KrillionMeta } from "./parse";

const MAX = PROMPTS * 100;

/**
 * Higher is better: the total out of 700. Points and botch follow ADR-003. Perfect is 700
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
  ...calibrated<KrillionMeta>({
    version: 2,
    average: 290,
    standardDeviation: 72,
    better: "higher",
    value: (share) => share.meta?.score,
  }),
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
});
