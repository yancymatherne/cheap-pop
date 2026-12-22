import { sharpshooter } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { parse, type MapTapMeta } from "./parse";

const MAX = 1000;

/**
 * Higher is better: the final score out of 1,000. Points are the score out of 1,000 (ADR-004).
 * Perfect is 100 in every round (a score of 1,000).
 */
export default defineGame<MapTapMeta>({
  id: "maptap",
  name: "MapTap",
  icon: "🌍",
  url: "https://www.maptap.gg",
  tags: ["geography", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 3, of: (share) => outOf(share.meta?.score ?? 0, MAX) },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  rounds: {
    name: "Round",
    measure: "Average score out of 100",
    of: (round) =>
      round.value === undefined || !round.max ? undefined : (100 * round.value) / round.max,
  },
  badges: [sharpshooter],
});
