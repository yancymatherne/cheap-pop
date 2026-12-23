/**
 * Reads Moolbak shares:
 *
 * ```
 * Moolbak Fri 18 Dec · Geography
 * 🪨 Rock · 70 m · 4 answers
 * 🟫🟫
 * 🟫🟫
 * 🟫
 * 🟫🪨
 * The diamonds are always a little deeper down.
 * moolbak.com
 * ```
 *
 * One question and five hints a day. An answer digs through the question and every hint it
 * also fits; where it stops, that hint is the next question. One answer through them all
 * reaches the diamonds at 100 m, two gold at 90 m, three silver at 80 m, more just rock: 10 m
 * less for each answer, down to 50 m at six. The header has the day and month and the day's
 * category, with no year.
 *
 * The header and the result line are required. One row per answer follows, from the game's
 * share code: a 🟫 for each layer it dug through, ⏰ when its time ran out, and the tier's emoji
 * (💎 🥇 🥈 🪨) at the bottom. Short of the diamonds, a line of the game's own comes next, then
 * the link: all part of the share when the link ends them. Moolbak
 * Unlimited, the paid mines from the archive, reads `Moolbak Unlimited · Geography` and is not
 * a daily puzzle, so it is not read.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { toShareDate } from "../_text";

export type MoolbakMeta = {
  /** How deep the answers dug, in metres: 100 for one answer. */
  depth: number;
  /** The day's category, as `Geography`. */
  category: string;
};

/** The deepest a mine goes: the diamonds, for one answer. */
export const DIAMONDS = 100;

const SHARE =
  /^Moolbak (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d{1,2}) ([A-Z][a-z]{2}) · ([A-Z][^\n·]{0,30}?)\n\p{Extended_Pictographic} [A-Z][a-z]+ · (\d{1,3}) m · (\d{1,2}) answers?$/gmu;
/** One row per answer (sticky), then the game's line and its link. */
const TAIL =
  /(?:\n[🟫⏰💎🥇🥈🪨]{1,8})+(?:\nThe diamonds are always a little deeper down\.)?\n(?:https?:\/\/)?(?:www\.)?moolbak\.com\/?(?=\n|$)/iuy;

/** Finds every daily Moolbak share in normalized message text. */
export function parse(text: string): Share<MoolbakMeta>[] {
  const shares: Share<MoolbakMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, dayText, monthName, category, depthText, answersText] = match;
    const date = toShareDate(monthName, dayText);
    const depth = Number(depthText);
    const answers = Number(answersText);
    if (date === null || depth > DIAMONDS || answers < 1) continue;
    let end = match.index + match[0].length;
    TAIL.lastIndex = end;
    const tail = TAIL.exec(text);
    if (tail) end += tail[0].length;
    shares.push({
      start: match.index,
      end,
      puzzle: date,
      raw: `${depth} m`,
      solved: true,
      perfect: depth === DIAMONDS,
      attempts: answers,
      meta: { depth, category: category ?? "" },
    });
  }
  return shares;
}
