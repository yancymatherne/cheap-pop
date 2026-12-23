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
 * play, from the game's share code: 🪙 a dime, 🟡 a laser (a perfect throw, shorter), 🟢 a good
 * snap, ⚪ a miss, 🔴 a pick, ⚫ a sack. The rating line ends with the day's title, by its
 * points out of 1,000: Hall of Fame, MVP, Pro Bowl, Starter, Backup QB or Scout team, kept as
 * `meta.title`. Then may
 * come `Played like <quarterback>.` and `Throwback: <quarterback>.`, each after a space or on a
 * line of its own.
 *
 * The header, the circles and the rating line are required. The link is part of the share on
 * the rating line or the next. Primetime, five more plays after Dimes, shares as
 * `Dimes No. N Primetime 🌙` and is not read.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { splitEmoji } from "../_text";

export type QbDimesMeta = {
  /** The day's passer rating, 0 to 158.3. */
  rating: number;
  /** Plays that were dimes. */
  dimes: number;
  /** Plays that were picked off (🔴). */
  picks: number;
  /** The day's title, by its points: `Hall of Fame` down to `Scout team`. */
  title: string;
};

/** The circle for a pick. */
export const PICK = "🔴";

/** Plays a day. */
export const PLAYS = 5;
/** A perfect passer rating. */
export const PERFECT_RATING = 158.3;

const SHARE = new RegExp(
  String.raw`^Dimes No\. (\d{1,4})\n([🪙🟡🟢⚪🔴⚫]{${PLAYS}})\n(\d{1,3}\.\d) passer rating, ([0-${PLAYS}]) dimes?\. (Hall of Fame|MVP|Pro Bowl|Starter|Backup QB|Scout team)\.(?:[ \n]Played like [^\n]{1,40}?\.)?(?:[ \n]Throwback: [^\n]{1,40}?\.)?(?=$| (?:https?:\/\/)?(?:www\.)?qbdimes\.io)`,
  "gmu",
);
/** The link, on the rating line or the next (sticky). */
const LINK = /[ \n](?:https?:\/\/)?(?:www\.)?qbdimes\.io\/?(?=\n|$)/iuy;

/** Finds every QB Dimes share in normalized message text. */
export function parse(text: string): Share<QbDimesMeta>[] {
  const shares: Share<QbDimesMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, number, circles = "", ratingText, dimesText, title = ""] = match;
    const rating = Number(ratingText);
    if (rating > PERFECT_RATING) continue;
    let end = match.index + match[0].length;
    LINK.lastIndex = end;
    const link = LINK.exec(text);
    if (link) end += link[0].length;
    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(number) },
      raw: ratingText ?? "",
      solved: true,
      perfect: rating === PERFECT_RATING,
      meta: {
        rating,
        dimes: Number(dimesText),
        picks: splitEmoji(circles).filter((circle) => circle === PICK).length,
        title,
      },
    });
  }
  return shares;
}
