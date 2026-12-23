/**
 * Reads Minute Cryptic shares:
 *
 * ```
 * Minute Cryptic - 16 September, 2026
 * "Vanilla? Ugh! Terrible ingredient for one's gag reflex?" (8)
 * ⚪🟣🟣🟣🟣🟣🟣🟣🟣🟣🟣
 * 🏆 1 hints – 1 under the community par (128,440 solvers so far).
 * https://www.minutecryptic.com/?utm_source=share
 * ```
 *
 * One cryptic clue a day, with hints to take along the way. The circles are the hints: ⚪ and
 * 🟡 are hints taken, 🟣 hints left, and the count of taken ones is the number the share states.
 * The hint line compares it with the community's par for the day, which moves as more people
 * solve, so only the hints are kept. The clue is the game's text.
 *
 * Header, clue, circles and hint line are required; the link is part of the share when it
 * follows.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { splitEmoji, toShareDate } from "../_text";

export type MinuteCrypticMeta = Record<string, never>;

/** Hints a clue has: one circle each. */
export const HINTS = 11;
/** A circle for a hint not taken. */
const LEFT = "🟣";

const SHARE = new RegExp(
  String.raw`^Minute Cryptic - (\d{1,2}) ([A-Z][a-z]+),? (\d{4})\n"[^"\n]{1,200}" \([\d ,-]{1,20}\)\n([⚪🟡🟣🟢🔵🟠🔴]{${HINTS}})\n\p{Extended_Pictographic}? ?(\d{1,2}) hints? – [^\n]{1,100}$`,
  "gmu",
);
/** The link, on the next line (sticky). */
const LINK = /\n(?:https?:\/\/)?(?:www\.)?minutecryptic\.com\/?(?:\?[^\s]*)?(?=\n|$)/iuy;

/** Finds every Minute Cryptic share in normalized message text. */
export function parse(text: string): Share<MinuteCrypticMeta>[] {
  const shares: Share<MinuteCrypticMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, dayText, monthName, yearText, circles = "", hintsText] = match;
    const date = toShareDate(monthName, dayText, yearText);
    const hints = Number(hintsText);
    const taken = splitEmoji(circles).filter((circle) => circle !== LEFT).length;
    if (date === null || hints !== taken) continue;
    let end = match.index + match[0].length;
    LINK.lastIndex = end;
    const link = LINK.exec(text);
    if (link) end += link[0].length;
    shares.push({
      start: match.index,
      end,
      puzzle: date,
      raw: `${hints} ${hints === 1 ? "hint" : "hints"}`,
      solved: true,
      perfect: hints === 0,
      hints,
    });
  }
  return shares;
}
