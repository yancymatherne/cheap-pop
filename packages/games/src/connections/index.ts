import { defineGame } from "../define";
import { parse, type ConnectionsMeta } from "./parse";

/**
 * Lower is better: the game's number is mistakes, and a fail counts as the four mistakes
 * that ended it, so fails stay in the average and score as four mistakes (40 points).
 * Points and botch follow ADR-003. Perfect is a solve with no mistakes.
 */
export default defineGame<ConnectionsMeta>({
  id: "connections",
  name: "Connections",
  url: "https://www.nytimes.com/games/connections",
  tags: ["words", "groups", "mistakes"],
  puzzle: { kind: "numbered", epoch: "2023-06-12", epochNumber: 1 },
  better: "lower",
  parse,
  points: { version: 2, average: 0.98, standardDeviation: 1.29 },
  score: { label: "mistakes", of: (result) => result.meta?.mistakes },
});
