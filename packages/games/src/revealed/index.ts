import { defineGame } from "../define";
import { parse, type RevealedMeta } from "./parse";

/**
 * Lower is better: the game's number is reveals plus hints, and a failed puzzle has none
 * (it counts as played, not in the average). Points, perfect and botch are provisional
 * until the scoring decision (CH-040): each reveal or hint costs 7.5 points, a solve never
 * scores under 10, and a fail scores 0 and is a botch. Perfect is a solve with neither.
 */
export default defineGame<RevealedMeta>({
  id: "revealed",
  name: "Revealed",
  url: "https://www.britannica.com/games/revealed",
  tags: ["picture", "clues"],
  puzzle: { kind: "dated" },
  better: "lower",
  parse,
  points: {
    v: 1,
    of: (share) =>
      share.solved
        ? Math.max(10, 100 - 7.5 * ((share.meta?.reveals ?? 0) + (share.hints ?? 0)))
        : 0,
  },
  score: {
    label: "reveals + hints",
    of: (result) => (result.solved ? (result.meta?.reveals ?? 0) + (result.hints ?? 0) : undefined),
  },
  botch: (share) => !share.solved,
});
