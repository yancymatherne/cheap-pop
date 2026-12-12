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
 * reached show ⎵ and the line ends 🤕 instead of 🎉. A share without its date line is
 * skipped, since the date is the puzzle.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { isBritannicaLink, nextLine, previousLine } from "../_families/britannica";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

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
    const dateLine = previousLine(text, match.index);
    const date = dateLine && DATE.exec(dateLine.text);
    const puzzle = date && toShareDate(date[1], date[2], date[3]);
    if (!dateLine || !puzzle) continue;

    const title = previousLine(text, dateLine.start);
    const start = title?.text === TITLE ? title.start : dateLine.start;
    const scoreEnd = match.index + match[0].length;
    const link = nextLine(text, scoreEnd);
    const answers = splitEmoji((match[1] ?? "").replaceAll(" ", "")).filter((a) => a !== "⎵");
    const score = Number(match[3]);

    shares.push({
      start,
      end: link && isBritannicaLink(link.text, "quiz/tightrope") ? link.end : scoreEnd,
      puzzle,
      raw: String(score),
      solved: match[2] === "🎉",
      perfect: answers.length === 9 && answers.every((a) => a === "✅"),
      rounds: answers.map((tier) => ({ tier })),
      meta: { score },
    });
  }
  return shares;
}
