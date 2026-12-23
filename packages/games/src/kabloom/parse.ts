/**
 * Reads Kabloom shares:
 *
 * ```
 * Kabloom #57 · Movies 🌋 8/8 · Golden Summit
 * ⭐⭐⭐⭐⭐🧗🧗🧗👑
 * ⏱️ Top in 0:45 · faster than 91%
 * Not one answer wasted. Only 17% reached the top.
 * https://kabloom.io/b/57-8
 * ```
 *
 * The header is the anchor: the puzzle number, the day's category, the questions answered
 * out of 8 and, for a full climb, the title reached. The early shares (#48) had no category.
 * Then, each taken only straight after the one before:
 *
 * - The climb: one emoji per question. ⭐, 🔥 and 🧗 are all answers right (they add up to
 *   the score): ⭐ a rare answer, 🔥 not known. 🌋 is where time ran out, ☁️ each question not reached, and 👑 marks the top. The
 *   early shares had a 🟩 per answer right instead.
 * - The time to the top (`⏱️ Top in 0:45 · faster than 91%`), since #57.
 * - The game's own sentence and its link: the sentence is taken only when the link follows it.
 *
 * @see docs/research/07-game-catalog.md
 */
import { splitEmoji } from "../_text";
import type { Share } from "../define";

export type KabloomMeta = {
  /** Questions answered right, out of 8. */
  score: number;
  /** The day's category, such as "TV shows"; missing from the early shares. */
  category?: string;
  /** The title reached by a full climb, such as "Golden Summit". */
  title?: string;
  /** The percent of that day's climbs to the top this one was faster than, from the time line. */
  fasterThan?: number;
};

/** Questions in a climb. */
export const QUESTIONS = 8;

const HEADER =
  /^Kabloom #(\d{1,5})(?: · ([^\n·🌋]+?))? 🌋 (\d)\/8(?: · ([A-Za-z][A-Za-z ]*[A-Za-z]))?$/gmu;
const CLIMB = /\n((?:⭐|🔥|🧗|🟩|🌋|☁️|☁|👑){1,9})(?=\n|$)/uy;
const TIME = /\n⏱️? Top in (\d{1,2}):(\d{2}) · faster than (\d{1,3})%(?=\n|$)/uy;
const LINK =
  /(?:\n[^\n]*)?\n(?:https?:\/\/)?(?:www\.)?kabloom\.io(?:\/b\/\d{1,5}-\d)?\/?(?=\n|$)/uy;

/** Reads `pattern` straight after `end`; the match, or undefined. */
function after(pattern: RegExp, text: string, end: number) {
  pattern.lastIndex = end;
  return pattern.exec(text) ?? undefined;
}

/** Finds every Kabloom share in normalized message text. */
export function parse(text: string): Share<KabloomMeta>[] {
  const shares: Share<KabloomMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const score = Number(match[3]);
    if (score > QUESTIONS) continue;
    let end = match.index + match[0].length;

    const climb = after(CLIMB, text, end);
    const marks = climb && splitEmoji(climb[1] ?? "").filter((mark) => mark !== "👑");
    if (climb) end += climb[0].length;
    const time = climb && after(TIME, text, end);
    if (time) end += time[0].length;
    const link = climb && after(LINK, text, end);
    if (link) end += link[0].length;

    const category = match[2];
    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(match[1]) },
      raw: `${score}/8`,
      // Reaching the top is the game's goal: a climb the lava stops short of it is a fail.
      // Wrong answers don't end a climb, so the top is also 8/8, a perfect.
      solved: score === QUESTIONS,
      perfect: score === QUESTIONS,
      ...(time && { timeSec: Number(time[1]) * 60 + Number(time[2]) }),
      ...(marks?.length === QUESTIONS && { rounds: marks.map((tier) => ({ tier })) }),
      meta: {
        score,
        ...(category && { category }),
        ...(match[4] && { title: match[4] }),
        ...(time && { fasterThan: Number(time[3]) }),
      },
    });
  }
  return shares;
}
