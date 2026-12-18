/**
 * Reads digit.party shares:
 *
 * ```
 * 🟦🟦🟫🟫🟧
 * 🟦🟦🟫🟨🟧
 * ⬜🟦🟨🟩🟩
 * 🟥🟥🟥🟪🟪
 * 🟥🟥⬜🟪🟪
 * day 1344: 164 points 100%
 * https://digit.party/
 * ```
 *
 * The anchor is the `day` line: the day's number, the points scored and the percent of
 * that day's best possible score. Points are not comparable across days, since each day's
 * best differs; the percent is. The grid above (5×5, coloured by digit) and the link below
 * are taken when present, and at least one of them must be: the grid is drawn from the
 * player's board and carries no result, so it is not kept. A comment typed on the `day`
 * line ends the share there, so the grid must be above it.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";

export type DigitPartyMeta = {
  /** The day's points, before taking the percent. */
  points: number;
  /** The percent of the day's best possible score, 0 to 100. */
  percent: number;
};

const DAY = /^day (\d{1,5}): (\d{1,4}) points (\d{1,3})%(?= |$)/gmu;
const ROW = /^[🟥🟧🟨🟩🟦🟪🟫⬛⬜]{5}$/u;
const LINK = /^(?:https?:\/\/)?(?:www\.)?digit\.party\/?$/iu;
const SIZE = 5;

/** Where the grid rows straight above `start` begin, up to five of them. */
function gridStart(text: string, start: number): number {
  let top = start;
  for (let rows = 0; rows < SIZE && top > 0; rows += 1) {
    const lineStart = text.lastIndexOf("\n", top - 2) + 1;
    if (!ROW.test(text.slice(lineStart, top - 1))) break;
    top = lineStart;
  }
  return top;
}

/** Finds every digit.party share in normalized message text. */
export function parse(text: string): Share<DigitPartyMeta>[] {
  const shares: Share<DigitPartyMeta>[] = [];
  for (const match of text.matchAll(DAY)) {
    const percent = Number(match[3]);
    if (percent > 100) continue;
    const start = gridStart(text, match.index);
    let end = match.index + match[0].length;
    const next = text[end] === "\n" ? text.slice(end + 1).split("\n", 1)[0] : undefined;
    if (next !== undefined && LINK.test(next)) end += 1 + next.length;
    else if (start === match.index) continue;

    shares.push({
      start,
      end,
      puzzle: { number: Number(match[1]) },
      raw: `${percent}%`,
      solved: true,
      perfect: percent === 100,
      meta: { points: Number(match[2]), percent },
    });
  }
  return shares;
}
