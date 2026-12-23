import { spelledOut } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { type MinuteCrypticMeta, parse } from "./parse";

/**
 * Lower is better: the game's number is hints taken, letters included. Points are the help left
 * out of the help the clue had, one circle each (ADR-004): of 11, none taken 100, one 91, six 45. Perfect is no hints. No share of a clue given up
 * has been seen, so every share is a solve.
 */
export default defineGame<MinuteCrypticMeta>({
  id: "minute-cryptic",
  name: "Minute Cryptic",
  icon: "🧩",
  url: "https://www.minutecryptic.com",
  tags: ["words", "hints"],
  puzzle: { kind: "dated" },
  better: "lower",
  cannotFail: true,
  parse,
  points: {
    version: 1,
    of: (share) => {
      const slots = share.meta?.slots ?? 0;
      return slots === 0 ? 0 : outOf(slots - (share.hints ?? slots), slots);
    },
  },
  score: { label: "hints", of: (result) => result.hints },
  badges: [spelledOut],
});
