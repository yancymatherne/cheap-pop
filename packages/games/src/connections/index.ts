import { defineGame } from "../define";
import { parse, type ConnectionsMeta } from "./parse";

/** Points by mistakes for a solve: none, one, two, three. */
const POINTS = [100, 80, 60, 40];

/**
 * Lower is better: the game's number is mistakes, and a fail counts as the four mistakes
 * that ended it, so fails stay in the average. Points, perfect and botch are provisional
 * until the scoring decision (CH-040): 100, 80, 60 or 40 for a solve with 0 to 3 mistakes,
 * 0 for a fail, which is the botch. Perfect is a solve with no mistakes.
 */
export default defineGame<ConnectionsMeta>({
  id: "connections",
  name: "Connections",
  url: "https://www.nytimes.com/games/connections",
  tags: ["words", "groups", "mistakes"],
  puzzle: { kind: "numbered", epoch: "2023-06-12", epochNumber: 1 },
  better: "lower",
  parse,
  points: {
    v: 1,
    of: (share) => (share.solved ? (POINTS[share.meta?.mistakes ?? 0] ?? 0) : 0),
  },
  score: { label: "mistakes", of: (result) => result.meta?.mistakes },
  botch: (share) => !share.solved,
});
