import { defineGame } from "../define";
import { calibrated } from "../points";
import { parse, type RevealedMeta } from "./parse";

/**
 * Lower is better: the game's number is a cost, reveals plus twice the hints, since players
 * take hints only after several reveals. A failed puzzle has no cost (it counts as played,
 * not in the average): with no time limit, a player who misses tends not to post at all, so
 * fails are too patchy to rank on. Points and botch follow ADR-003; with no worst outcome, a
 * fail is 0 points. Perfect is a solve with no reveals or hints.
 */
const cost = (reveals = 0, hints = 0): number => reveals + 2 * hints;

export default defineGame<RevealedMeta>({
  id: "revealed",
  name: "Revealed",
  url: "https://www.britannica.com/games/revealed",
  tags: ["picture", "clues"],
  puzzle: { kind: "dated" },
  better: "lower",
  parse,
  ...calibrated<RevealedMeta>({
    version: 2,
    average: 3.41,
    standardDeviation: 3.67,
    better: "lower",
    value: (share) => (share.solved ? cost(share.meta?.reveals, share.hints) : undefined),
  }),
  score: {
    label: "reveals + 2 × hints",
    of: (result) => (result.solved ? cost(result.meta?.reveals, result.hints) : undefined),
  },
});
