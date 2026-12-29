/**
 * Reads catfishing.net shares:
 *
 * ```
 * catfishing.net
 * #889 - 3/10
 * 🐟🐈🐟🐟🐟
 * 🐈🐟🐟🐟🐈
 * ```
 *
 * The domain line and the score line are required: the puzzle number and the score out of
 * 10, in halves (`3.5/10`). The two rows of five answers under them, one per question, are
 * taken when present: 🐈 right, 🥚 half right, 🐟 wrong. The site swaps in seasonal emoji
 * for a while (🎅 right and ❄️ wrong at Christmas 2026, 🎅 in any skin tone), which are read
 * as the usual three. The rows are kept only when they add up to the score. A comment typed
 * on the score line ends the share there.
 *
 * @see docs/research/07-game-catalog.md
 */
import { splitEmoji } from "../_text";
import type { Share } from "../define";

export type CatfishingMeta = {
  /** Questions right out of 10, a half-right answer counting half. */
  score: number;
};

/** Questions in a puzzle. */
export const QUESTIONS = 10;

const SHARE = /^catfishing\.net\n#(\d{1,5}) - (\d{1,2}(?:\.5)?)\/10(?= |$)/gmu;
/** One answer: the usual three, or a seasonal one (a skin tone and a variation selector allowed). */
const ANSWER = String.raw`(?:🐈|🥚|🐟|🎅[🏻-🏿]?|❄\uFE0F?)`;
/** The two rows of answers, read straight after the score line (sticky). */
const ROWS = new RegExp(String.raw`\n(${ANSWER}{5})\n(${ANSWER}{5})$`, "muy");

/** Each seasonal answer as the usual one it stands for. */
const SEASONAL: Record<string, string> = { "🎅": "🐈", "❄": "🐟" };

/** The ten answers as 🐈, 🥚 and 🐟, in order. */
function readAnswers(rows: string): string[] {
  return splitEmoji(rows.replaceAll(/[🏻-🏿]/gu, "")).map((answer) => SEASONAL[answer] ?? answer);
}

/** Whether the answers add up to the score, a half-right answer counting half. */
function addsUp(answers: string[], score: number): boolean {
  const right = answers.filter((answer) => answer === "🐈").length;
  const half = answers.filter((answer) => answer === "🥚").length;
  return right + half / 2 === score;
}

/** Finds every catfishing.net share in normalized message text. */
export function parse(text: string): Share<CatfishingMeta>[] {
  const shares: Share<CatfishingMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const score = Number(match[2]);
    if (score > QUESTIONS) continue;
    let end = match.index + match[0].length;
    ROWS.lastIndex = end;
    const rows = ROWS.exec(text);
    const answers = rows && readAnswers(`${rows[1]}${rows[2]}`);
    const kept = answers && addsUp(answers, score) ? answers : undefined;
    if (rows) end += rows[0].length;

    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(match[1]) },
      raw: `${score}/10`,
      solved: true,
      perfect: score === QUESTIONS,
      ...(kept && { rounds: kept.map((tier) => ({ tier })) }),
      meta: { score },
    });
  }
  return shares;
}
