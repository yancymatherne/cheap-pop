import { defineGame } from "../define";
import { parse, type ConnectionsMeta } from "./parse";

/**
 * Lower is better: the game's number is mistakes, and a fail counts as the four mistakes
 * that ended it, so fails stay in the average. Points, perfect and botch are provisional
 * until the scoring decision (CH-040): 100 for a solve with no mistakes and 20 fewer for
 * each mistake, 0 for a fail, which is the botch. Perfect is a solve with no mistakes.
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
    of: (share) => (share.solved ? 100 - 20 * (share.meta?.mistakes ?? 0) : 0),
  },
  score: { label: "mistakes", of: (result) => result.meta?.mistakes },
  botch: (share) => !share.solved,
});
