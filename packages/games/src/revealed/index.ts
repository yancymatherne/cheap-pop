import { grandSlam } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { parse, type RevealedMeta } from "./parse";

/**
 * Lower is better: the game's number is a cost, reveals plus twice the hints, since players
 * take hints only after several reveals. A failed puzzle has no cost (it counts as played,
 * not in the average): with no time limit, a player who misses tends not to post at all, so
 * fails are too patchy to rank on. Perfect is a solve with no reveals or hints.
 *
 * Points (ADR-004): the game allows 7 reveals and earns a hint for every two, with a fourth
 * after the seventh, so the cost is at most 15. Points are what is left out of 16, the 16th
 * unit being the solve itself: no help 100, everything used and still solved 6, a fail 0.
 */
const cost = (reveals = 0, hints = 0): number => reveals + 2 * hints;
const MAX_COST = cost(7, 4);

export default defineGame<RevealedMeta>({
  id: "revealed",
  name: "Revealed",
  icon: "🔍",
  url: "https://www.britannica.com/games/revealed",
  tags: ["picture", "clues"],
  puzzle: { kind: "dated" },
  better: "lower",
  parse,
  points: {
    version: 3,
    of: (share) =>
      share.solved ? outOf(MAX_COST + 1 - cost(share.meta?.reveals, share.hints), MAX_COST + 1) : 0,
  },
  score: {
    label: "reveals + 2 × hints",
    failsLeftOut: true,
    of: (result) => (result.solved ? cost(result.meta?.reveals, result.hints) : undefined),
  },
  badges: [grandSlam],
});
