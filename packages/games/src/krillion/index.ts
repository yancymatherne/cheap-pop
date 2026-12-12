import { defineGame } from "../define";
import { PROMPTS, parse, type KrillionMeta } from "./parse";

const MAX = PROMPTS * 100;

/**
 * Higher is better: the total out of 700. Points, perfect and botch are provisional until
 * the scoring decision (CH-040): points are the total divided by 7, perfect is 700 (every
 * answer in the top tier), and a botch is under 150, the bottom of the group's results so
 * far (1 of 36).
 */
export default defineGame<KrillionMeta>({
  id: "krillion",
  name: "Krillion",
  url: "https://krillion.io",
  tags: ["words", "score", "rounds"],
  puzzle: { kind: "numbered", epoch: "2026-07-16", epochNumber: 1 },
  better: "higher",
  parse,
  points: { v: 1, of: (share) => (share.meta?.score ?? 0) / PROMPTS },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  botch: (share) => (share.meta?.score ?? 0) < 150,
});
