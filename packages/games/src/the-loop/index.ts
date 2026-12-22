import { defineGame } from "../define";
import { outOf } from "../points";
import { ATTEMPTS, parse, type TheLoopMeta } from "./parse";

/**
 * Lower is better: the game's number is attempts, and a fail counts as one more than the
 * last attempt (6), so fails stay in the average. Points are the green circles left out of
 * 5 (ADR-004): first try 100, then 80, 60, 40, 20; a fail 0. Perfect is right first time.
 */
export default defineGame<TheLoopMeta>({
  id: "the-loop",
  name: "The Loop",
  icon: "🌀",
  url: "https://www.britannica.com/games/loop",
  tags: ["trivia", "attempts"],
  puzzle: { kind: "dated" },
  better: "lower",
  lastTry: ATTEMPTS,
  parse,
  points: {
    version: 3,
    of: (share) =>
      share.solved ? outOf(ATTEMPTS + 1 - (share.attempts ?? ATTEMPTS), ATTEMPTS) : 0,
  },
  score: {
    label: "attempts",
    of: (result) => (result.solved ? result.attempts : ATTEMPTS + 1),
  },
});
