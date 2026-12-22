import { cardInReverse, purpleFirst } from "./badges";
import { defineGame } from "../define";
import { outOf } from "../points";
import { parse, type ConnectionsMeta } from "./parse";

/**
 * Lower is better: the game's number is mistakes, and a fail counts as the four mistakes
 * that ended it, so fails stay in the average. Points are correct guesses out of guesses
 * (ADR-004): no mistakes 100, then 80, 67, 57; a fail with two groups found 33. Perfect is
 * a solve with no mistakes.
 */
export default defineGame<ConnectionsMeta>({
  id: "connections",
  name: "Connections",
  icon: "🔗",
  url: "https://www.nytimes.com/games/connections",
  tags: ["words", "groups", "mistakes"],
  puzzle: { kind: "numbered", epoch: "2023-06-12", epochNumber: 1 },
  better: "lower",
  // Four groups and three mistakes: one more mistake ends the game.
  lastTry: 7,
  parse,
  points: {
    version: 3,
    of: (share) => {
      const groups = share.meta?.groupOrder.length ?? 0;
      return outOf(groups, groups + (share.meta?.mistakes ?? 0));
    },
  },
  score: { label: "mistakes", of: (result) => result.meta?.mistakes },
  badges: [purpleFirst, cardInReverse],
});
