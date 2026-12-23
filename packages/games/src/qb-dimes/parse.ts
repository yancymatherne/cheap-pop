/**
 * Reads QB Dimes shares:
 *
 * ```
 * Dimes No. 6
 * 🪙🟢⚪🟢🟢
 * 119.8 passer rating, 1 dime. Pro Bowl.
 * https://qbdimes.io/
 * ```
 *
 * Five plays a day, each graded out of 200; the day is shown as an NFL passer rating, where
 * 158.3 is perfect. A dime is a perfect 200 thrown 12 or more yards downfield. One circle per
 * play: 🪙 a dime, and the site gives no legend for the others (🟢, ⚪, 🔴), so they are not
 * kept. The rating line ends with the game's name for the day (`Scout team.`, `Pro Bowl.`).
 *
 * The header, the circles and the rating line are required. The link is part of the share on
 * the rating line or the next.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";

export type QbDimesMeta = {
  /** The day's passer rating, 0 to 158.3. */
  rating: number;
  /** Plays that were dimes. */
  dimes: number;
};

/** Plays a day. */
export const PLAYS = 5;
/** A perfect passer rating. */
export const PERFECT_RATING = 158.3;

const SHARE = new RegExp(
  String.raw`^Dimes No\. (\d{1,4})\n((?:[🔴🟠🟡🟢🔵🟣🟤⚪⚫🪙]){${PLAYS}})\n(\d{1,3}\.\d) passer rating, ([0-${PLAYS}]) dimes?\. [A-Z][A-Za-z' -]{0,30}\.`,
  "gmu",
);
/** The link, on the rating line or the next (sticky). */
const LINK = /[ \n](?:https?:\/\/)?(?:www\.)?qbdimes\.io\/?(?=\n|$)/iuy;

/** Finds every QB Dimes share in normalized message text. */
export function parse(text: string): Share<QbDimesMeta>[] {
  const shares: Share<QbDimesMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, number, , ratingText, dimesText] = match;
    const rating = Number(ratingText);
    if (rating > PERFECT_RATING) continue;
    let end = match.index + match[0].length;
    LINK.lastIndex = end;
    const link = LINK.exec(text);
    if (link) end += link[0].length;
    else if (!/^(?:\n|$)/u.test(text.slice(end))) continue;
    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(number) },
      raw: ratingText ?? "",
      solved: true,
      perfect: rating === PERFECT_RATING,
      meta: { rating, dimes: Number(dimesText) },
    });
  }
  return shares;
}
