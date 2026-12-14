import { defineGame } from "../define";
import { calibrated } from "../points";
import { parse, type TightropeMeta } from "./parse";

/**
 * Nine questions, each worth up to an assumed 300 points that fall as the 15-second timer
 * runs, so the most is 2,700. The best score seen is 2,440. Points and botch follow
 * ADR-003; losing the game (three 💔) keeps its score and is a botch.
 */
const MAX = 2700;

export default defineGame<TightropeMeta>({
  id: "tightrope",
  name: "Tightrope",
  url: "https://www.britannica.com/quiz/tightrope",
  tags: ["trivia", "score", "rounds"],
  puzzle: { kind: "dated" },
  better: "higher",
  parse,
  ...calibrated<TightropeMeta>({
    version: 2,
    average: 1942,
    standardDeviation: 404,
    better: "higher",
    value: (share) => share.meta?.score,
  }),
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
});
