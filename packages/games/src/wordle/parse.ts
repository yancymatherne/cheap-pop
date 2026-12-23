/**
 * Reads Wordle shares (NYT):
 *
 * ```
 * Wordle 1,933 2/6*
 *
 * ⬜⬜🟧🟧⬜
 * 🟧🟧🟧🟧🟧
 * ```
 *
 * The header has the puzzle number, with a thousands comma, and the guesses out of 6, or
 * `X/6` for a fail; `*` marks hard mode. One row of five per guess follows after a blank line:
 * 🟩/🟧 right, 🟨/🟦 in the word, ⬛/⬜ not in it (the second colour of each is high-contrast
 * mode, the last dark or light mode). The rows are part of the share when they follow.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";

export type WordleMeta = {
  /** Played in hard mode, shown as `*`. */
  hardMode: boolean;
};

/** Guesses a player has. */
export const GUESSES = 6;

const SHARE = /^Wordle (\d{1,2},?\d{3}|\d{1,3}) ([1-6X])\/6(\*?)$/gmu;
/** The guess rows, after a blank line or straight after the header (sticky). */
const ROWS = /\n\n?(?:[⬛⬜🟩🟨🟧🟦]{5}\n){0,5}[⬛⬜🟩🟨🟧🟦]{5}(?=\n|$)/uy;

/** Finds every Wordle share in normalized message text. */
export function parse(text: string): Share<WordleMeta>[] {
  const shares: Share<WordleMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, number = "", score, star] = match;
    const solved = score !== "X";
    const attempts = solved ? Number(score) : GUESSES;
    let end = match.index + match[0].length;
    ROWS.lastIndex = end;
    const rows = ROWS.exec(text);
    if (rows) end += rows[0].length;
    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(number.replace(",", "")) },
      raw: `${score}/6${star}`,
      solved,
      perfect: solved && attempts === 1,
      attempts,
      meta: { hardMode: star === "*" },
    });
  }
  return shares;
}
