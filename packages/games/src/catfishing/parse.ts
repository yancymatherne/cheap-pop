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
 * taken when present: 🐈 right, 🥚 half right, 🐟 wrong. A comment typed on the score line
 * ends the share there.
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
/** The two rows of answers, read straight after the score line (sticky). */
const ROWS = /\n((?:🐈|🥚|🐟){5})\n((?:🐈|🥚|🐟){5})$/muy;

/** Finds every catfishing.net share in normalized message text. */
export function parse(text: string): Share<CatfishingMeta>[] {
  const shares: Share<CatfishingMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const score = Number(match[2]);
    if (score > QUESTIONS) continue;
    let end = match.index + match[0].length;
    ROWS.lastIndex = end;
    const rows = ROWS.exec(text);
    if (rows) end += rows[0].length;

    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(match[1]) },
      raw: `${score}/10`,
      solved: true,
      perfect: score === QUESTIONS,
      ...(rows && { rounds: splitEmoji(`${rows[1]}${rows[2]}`).map((tier) => ({ tier })) }),
      meta: { score },
    });
  }
  return shares;
}
