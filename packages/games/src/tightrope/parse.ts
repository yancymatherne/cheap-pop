/**
 * Reads Tightrope shares (Britannica's daily nine-question trivia game):
 *
 * ```
 * Tightrope, a daily trivia game | Britannica
 *
 * Dec. 7, 2026
 *
 * T I G H T R O P E
 * ✅ ✅ ✅ ✅ 💔 ✅ ✅ ✅ ✅ 🎉
 *
 * My Score: 1940
 * https://www.britannica.com/quiz/tightrope
 * ```
 *
 * The letters, rounds and score lines are required; title, date and link are taken when
 * present, with or without blank lines between. Three 💔 end the game: the questions not
 * reached show ⎵ and the line ends 🤕 instead of 🎉. Some players trim the title and
 * date off; such a share counts for the day it was posted.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { isBritannicaLink, nextLine, previousLine } from "../_families/britannica";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

/** Questions in a game. */
export const QUESTIONS = 9;
/** The most one question can score, assumed: the best score seen is 2,440 of 2,700. */
export const QUESTION_MAX = 300;

export type TightropeMeta = {
  /** The total score; each question's share falls the longer the answer takes. */
  score: number;
};

const TITLE = "Tightrope, a daily trivia game | Britannica";
const DATE = new RegExp(`^${SHARE_DATE_PATTERN}$`, "iu");
/** Letters line, rounds line (nine answers, then 🎉 or 🤕), any blank lines, score line. */
const BODY = /^T I G H T R O P E\n((?:(?:✅|💔|⎵) ?){9})(🎉|🤕)\n+My Score: ?(\d{1,5})$/gmu;

export function parse(text: string): Share<TightropeMeta>[] {
  const shares: Share<TightropeMeta>[] = [];
  for (const match of text.matchAll(BODY)) {
    const above = previousLine(text, match.index);
    const date = above && DATE.exec(above.text);
    const dated = date && toShareDate(date[1], date[2], date[3]);
    // A line that looks like a date but is not one is a misread share, not a trimmed one.
    if (date && !dated) continue;
    const dateLine = dated ? above : null;

    const title = previousLine(text, dateLine?.start ?? match.index);
    const start = title?.text === TITLE ? title.start : (dateLine?.start ?? match.index);
    const scoreEnd = match.index + match[0].length;
    const link = nextLine(text, scoreEnd);
    const answers = splitEmoji((match[1] ?? "").replaceAll(" ", "")).filter((a) => a !== "⎵");
    const score = Number(match[3]);
    const solved = match[2] === "🎉";

    shares.push({
      start,
      end: link && isBritannicaLink(link.text, "quiz/tightrope") ? link.end : scoreEnd,
      puzzle: dated ?? { posted: true },
      raw: String(score),
      solved,
      perfect: solved && answers.length === 9 && answers.every((a) => a === "✅"),
      rounds: answers.map((tier) => ({ tier })),
      meta: { score },
    });
  }
  return shares;
}
