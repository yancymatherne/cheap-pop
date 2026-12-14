import { defineGame } from "../define";
import { calibrated } from "../points";
import { ATTEMPTS, parse, type TheLoopMeta } from "./parse";

/**
 * Lower is better: the game's number is attempts, and a fail counts as one more than the
 * last attempt (6), so fails stay in the average. Points and botch follow ADR-003, a fail
 * scoring as those 6 attempts (26 points). Perfect is right first time.
 */
export default defineGame<TheLoopMeta>({
  id: "the-loop",
  name: "The Loop",
  url: "https://www.britannica.com/games/loop",
  tags: ["trivia", "attempts"],
  puzzle: { kind: "dated" },
  better: "lower",
  parse,
  ...calibrated<TheLoopMeta>({
    version: 2,
    average: 2.56,
    standardDeviation: 1.06,
    better: "lower",
    value: (share) => (share.solved ? share.attempts : ATTEMPTS + 1),
  }),
  score: {
    label: "attempts",
    of: (result) => (result.solved ? result.attempts : ATTEMPTS + 1),
  },
});
