import { rockBottom } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { DIAMONDS, type MoolbakMeta, parse } from "./parse";

/**
 * Higher is better: the game's number is the depth reached, in metres. Points are the depth out
 * of 100 (ADR-004): one answer 100, two 90, three 80, and 10 less for each answer after. Perfect is the diamonds. Every
 * dig reaches the bottom in the end, so it can't be failed.
 */
export default defineGame<MoolbakMeta>({
  id: "moolbak",
  name: "Moolbak",
  icon: "⛏️",
  url: "https://moolbak.com",
  tags: ["geography", "trivia"],
  puzzle: { kind: "dated" },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 1, of: (share) => outOf(share.meta?.depth ?? 0, DIAMONDS) },
  score: { label: "metres", max: DIAMONDS, of: (result) => result.meta?.depth },
  badges: [rockBottom],
});
