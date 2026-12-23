/**
 * Reads Time Machine shares (Box Score):
 *
 * ```
 * Time Machine (2026-09-22)
 * 4/6 ✨
 *
 * 🟥⬇
 * 🟥⬆
 * 🟥⬆
 * 🟩
 *
 * https://boxscore.email/games/time-machine
 * ```
 *
 * The header, with the puzzle's ISO date, and the score line (guesses out of 6) are
 * required; the game adds ✨ to a solve. One row per guess follows, sometimes after a blank
 * line, from the game's share code: 🟥⬆ wrong, the answer is later; 🟥⬇ wrong, the answer is
 * earlier; 🟩 right. A link to the game straight after the rows, or after one blank line, is
 * part of the share. A miss is `X/6`, with no ✨; none has been posted yet.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";

export type TimeMachineMeta = Record<string, never>;

/** Guesses a player has. */
export const GUESSES = 6;

const SHARE = /^Time Machine \((\d{4})-(\d{2})-(\d{2})\)\n([1-6X])\/6(?: ✨)?$/gmu;
/** The guess rows, read straight after the score line (sticky), after an optional blank line. */
const ROWS = /(?:\n\n?)((?:🟥[⬆⬇]\n)*(?:🟥[⬆⬇]|🟩))(?=\n|$)/uy;
/** The game's link, straight after the rows or after one blank line (sticky). */
const LINK = /\n\n?(?:https?:\/\/)?(?:www\.)?boxscore\.email\/games\/time-machine\/?(?=\n|$)/iuy;

/** Finds every Time Machine share in normalized message text. */
export function parse(text: string): Share<TimeMachineMeta>[] {
  const shares: Share<TimeMachineMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, year, month, day, score] = match;
    const solved = score !== "X";
    const attempts = solved ? Number(score) : GUESSES;
    let end = match.index + match[0].length;
    ROWS.lastIndex = end;
    const rows = ROWS.exec(text);
    if (rows) {
      end += rows[0].length;
      LINK.lastIndex = end;
      const link = LINK.exec(text);
      if (link) end += link[0].length;
    }
    shares.push({
      start: match.index,
      end,
      puzzle: { year: Number(year), month: Number(month), day: Number(day) },
      raw: `${score}/6`,
      solved,
      perfect: solved && attempts === 1,
      attempts,
    });
  }
  return shares;
}
