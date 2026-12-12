import { defineGame } from "../define";
import { parse, type MapTapMeta } from "./parse";

const MAX = 1000;

/**
 * Higher is better: the final score out of 1,000. Points, perfect and botch are
 * provisional until the scoring decision (CH-040): points are the score divided by 10,
 * perfect is 100 in every round (a score of 1,000), and a botch is a score under 650,
 * about the bottom 2% of the group's results so far.
 */
export default defineGame<MapTapMeta>({
  id: "maptap",
  name: "MapTap",
  url: "https://www.maptap.gg",
  tags: ["geography", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  parse,
  points: { v: 1, of: (share) => (share.meta?.score ?? 0) / 10 },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  botch: (share) => (share.meta?.score ?? 0) < 650,
});
