import { gooseEgg, houseCall } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { type NoHuddleMeta, parse, SNAPS, TOUCHDOWN } from "./parse";

/**
 * Higher is better: the game's number is net yards, with a win counted as the touchdown's 65.
 * Points are the yards out of 65 (ADR-004), so a win is 100 and a tie or a loss its share of the
 * field, from 0 (none gained, or yards lost) to just under 100. A tie is a solve and a loss a fail.
 * Every win is perfect: the game has no better result than a touchdown, and how many snaps it
 * took is kept as attempts.
 */
export default defineGame<NoHuddleMeta>({
  id: "no-huddle",
  name: "No-Huddle",
  icon: "🏈",
  url: "https://playnohuddle.com",
  tags: ["trivia", "sports"],
  puzzle: { kind: "dated" },
  better: "higher",
  lastTry: SNAPS,
  parse,
  points: {
    version: 1,
    of: (share) => outOf(share.meta?.yards ?? 0, TOUCHDOWN),
  },
  score: {
    label: "net yards",
    max: TOUCHDOWN,
    of: (result) => result.meta?.yards,
  },
  badges: [houseCall, gooseEgg],
});
