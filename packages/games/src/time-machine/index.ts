import { defineGame } from "../define";
import { outOf } from "../points";
import { GUESSES, parse, type TimeMachineMeta } from "./parse";

/**
 * Lower is better: the game's number is guesses, and a fail counts as one more than the last
 * guess (7), so fails stay in the average. Points are the guesses left out of 6 (ADR-004):
 * first guess 100, then 83, 67, 50, 33, 17; a fail 0. Perfect is right first time.
 */
export default defineGame<TimeMachineMeta>({
  id: "time-machine",
  name: "Time Machine",
  icon: "⏳",
  url: "https://boxscore.email/games/time-machine",
  tags: ["trivia", "guesses"],
  puzzle: { kind: "dated" },
  better: "lower",
  lastTry: GUESSES,
  parse,
  points: {
    version: 1,
    of: (share) => (share.solved ? outOf(GUESSES + 1 - (share.attempts ?? GUESSES), GUESSES) : 0),
  },
  score: {
    label: "guesses",
    of: (result) => (result.solved ? result.attempts : GUESSES + 1),
  },
});
