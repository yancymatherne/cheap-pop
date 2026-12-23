import { defineGame } from "../define";
import { outOf } from "../points";
import { HINTS, type MinuteCrypticMeta, parse } from "./parse";

/**
 * Lower is better: the game's number is hints taken. Points are the hints left out of 11
 * (ADR-004): none taken 100, one 91, six 45. Perfect is no hints. No share of a clue given up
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
  points: { version: 1, of: (share) => outOf(HINTS - (share.hints ?? HINTS), HINTS) },
  score: { label: "hints", of: (result) => result.hints },
});
