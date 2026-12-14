import { defineGame } from "../define";
import { calibrated } from "../points";
import { parse, type MapTapMeta } from "./parse";

const MAX = 1000;

/**
 * Higher is better: the final score out of 1,000. Points and botch follow ADR-003.
 * Perfect is 100 in every round (a score of 1,000).
 */
export default defineGame<MapTapMeta>({
  id: "maptap",
  name: "MapTap",
  url: "https://www.maptap.gg",
  tags: ["geography", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  parse,
  ...calibrated<MapTapMeta>({
    version: 2,
    average: 853,
    standardDeviation: 79,
    better: "higher",
    value: (share) => share.meta?.score,
  }),
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
});
