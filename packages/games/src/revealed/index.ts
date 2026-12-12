import { defineGame } from "../define";
import { parse, type RevealedMeta } from "./parse";

/**
 * Lower is better: the game's number is a cost, reveals plus twice the hints, since players
 * take hints only after several reveals. A failed puzzle has no cost (it counts as played,
 * not in the average): with no time limit, a player who misses tends not to post at all, so
 * fails are too patchy to rank on. Points, perfect and botch are provisional until the
 * scoring decision (CH-040): each cost unit is 6 points, a solve never scores under 10, and
 * a fail scores 0 and is a botch. Perfect is a solve with no reveals or hints.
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
  points: {
    v: 1,
    of: (share) =>
      share.solved ? Math.max(10, 100 - 6 * cost(share.meta?.reveals, share.hints)) : 0,
  },
  score: {
    label: "reveals + 2 × hints",
    of: (result) => (result.solved ? cost(result.meta?.reveals, result.hints) : undefined),
  },
  botch: (share) => !share.solved,
});
