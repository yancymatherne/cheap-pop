import { defineGame } from "../define";
import { ATTEMPTS, parse, type TheLoopMeta } from "./parse";

/**
 * Lower is better: the game's number is attempts, and a fail counts as one more than the
 * last attempt (6), so fails stay in the average. Points, perfect and botch are provisional
 * until the scoring decision (CH-040): 100 for a solve on the first attempt and 20 fewer for
 * each one after, 0 for a fail, which is the botch. Perfect is right first time.
 */
export default defineGame<TheLoopMeta>({
  id: "the-loop",
  name: "The Loop",
  url: "https://www.britannica.com/games/loop",
  tags: ["trivia", "attempts"],
  puzzle: { kind: "dated" },
  better: "lower",
  parse,
  points: {
    v: 1,
    of: (share) => (share.solved ? 120 - 20 * (share.attempts ?? ATTEMPTS) : 0),
  },
  score: {
    label: "attempts",
    of: (result) => (result.solved ? result.attempts : ATTEMPTS + 1),
  },
  botch: (share) => !share.solved,
});
