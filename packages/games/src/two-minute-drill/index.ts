import { outcoached } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { parse, type TwoMinuteDrillMeta } from "./parse";

/**
 * Higher is better: the game's number is the share of simulated NFL play-callers the day's calls
 * beat, which doesn't move as more people play. Points are that percentage (ADR-004). A drive won
 * (or not lost: tied into overtime, or to halftime) is a solve, a loss a fail. Perfect is every
 * call the best one (all 🟩) in a drive not lost.
 */
export default defineGame<TwoMinuteDrillMeta>({
  id: "two-minute-drill",
  name: "Two-Minute Drill",
  icon: "📋",
  url: "https://nfl2mindrill.com",
  tags: ["sports", "score"],
  puzzle: { kind: "numbered", epoch: "2026-10-12", epochNumber: 1 },
  better: "higher",
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.betterThan ?? 0, 100) },
  score: { label: "percentile", max: 100, of: (result) => result.meta?.betterThan },
  badges: [outcoached],
});
