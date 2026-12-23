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
 * One cryptic clue a day, with help to take along the way: written hints, and letters of the
 * answer. One circle per piece of help the clue has (its hints and the answer's letters), from
 * the game's share code: ⚪ a hint taken, 🟡 a letter revealed, 🟣 not taken. The share counts
 * both kinds as hints, and that count must match the circles. The line compares it with the
 * community's par for the day (🏆 under, 🤝 matched, 🏋 over), or says `🏁 Early solver!` while
 * few have solved; par moves as more people solve, so only the hints are kept. The clue is the
 * game's text.
 *
 * Header, clue, circles and hint line are required; the link is part of the share when it
 * follows.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { splitEmoji, toShareDate } from "../_text";

export type MinuteCrypticMeta = {
  /** Help the clue had: its written hints and the answer's letters, one circle each. */
  slots: number;
};
/** A circle for help not taken. */
const LEFT = "🟣";

const SHARE = new RegExp(
  String.raw`^Minute Cryptic - (\d{1,2}) ([A-Z][a-z]+),? (\d{4})\n"[^"\n]{1,200}" \([\d ,-]{1,20}\)\n([⚪🟡🟣]{1,40})\n\p{Extended_Pictographic}? ?(?:(\d{1,2}) hints? – [^\n]{1,100}|Early solver! [^\n]{1,80} I solved it with (\d{1,2}) hints?\.)$`,
  "gmu",
);
/** The link, on the next line (sticky). */
const LINK = /\n(?:https?:\/\/)?(?:www\.)?minutecryptic\.com\/?(?:\?[^\s]*)?(?=\n|$)/iuy;

/** Finds every Minute Cryptic share in normalized message text. */
export function parse(text: string): Share<MinuteCrypticMeta>[] {
  const shares: Share<MinuteCrypticMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, dayText, monthName, yearText, circles = "", hintsText, earlyHintsText] = match;
    const date = toShareDate(monthName, dayText, yearText);
    const hints = Number(hintsText ?? earlyHintsText);
    const slots = splitEmoji(circles);
    const taken = slots.filter((circle) => circle !== LEFT).length;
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
      meta: { slots: slots.length },
    });
  }
  return shares;
}
