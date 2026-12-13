import { defineGame } from "../define";
import { parse, type TightropeMeta } from "./parse";

/**
 * Nine questions, each worth up to an assumed 300 points that fall as the 15-second timer
 * runs, so the most is 2,700. The best score seen is 2,440. Provisional until the
 * scoring decision (CH-040), like the botch rule: losing the game (three 💔).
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
  // Capped: the maximum is assumed, and a higher score must not break the points scale.
  points: { v: 1, of: (share) => Math.min(100, ((share.meta?.score ?? 0) / MAX) * 100) },
  score: { label: "score", max: MAX, of: (result) => result.meta?.score },
  botch: (share) => !share.solved,
});
