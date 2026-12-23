import { sharkBait } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { QUESTIONS, parse, type StatSharksMeta } from "./parse";

/**
 * Higher is better: right answers in a row out of 10, the run ending at the first miss.
 * Points are the score out of 10 (ADR-004). Every share ends the game, so it can't be
 * failed; a low score is a botch. Perfect is 10/10.
 */
export default defineGame<StatSharksMeta>({
  id: "stat-sharks",
  name: "Stat Sharks",
  icon: "🦈",
  url: "https://boxscore.email/games/statsharks",
  tags: ["trivia", "score"],
  puzzle: { kind: "dated" },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.score ?? 0, QUESTIONS) },
  score: { label: "score", max: QUESTIONS, of: (result) => result.meta?.score },
  badges: [sharkBait],
});
