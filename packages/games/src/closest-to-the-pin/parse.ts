/**
 * Reads Closest To The Pin shares:
 *
 * ```
 * ⛳ Closest To The Pin · Dec 23
 * 🏈 NFL: 98
 * 🏀 NBA: 68
 * ⚾ MLB: 0
 * Total: 166 / 300
 * https://closest2thepin.app
 * ```
 *
 * Three holes a day, one each for the NFL, NBA and MLB, always in that order: an all-time list
 * and a pin from 1 to 100, and one guess at the player ranked there. A hole scores 100 less a
 * point per spot away, and 0 for a player 100 or more spots off or not on the list. The share
 * code (closest2thepin.app) writes the header, the three holes and the total; the link is added
 * by the share sheet, on the next line.
 *
 * Every line but the link is required, and the total must be the holes' sum. A comment typed
 * on the total line ends the share there.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Round } from "@cheap-pop/core";
import type { Share } from "../define";
import { SHARE_DATE_PATTERN, toShareDate } from "../_text";

export type ClosestToThePinMeta = {
  /** The day's total, 0 to 300. */
  score: number;
};

/** The most a hole scores: the pin itself. */
export const HOLE_MAX = 100;
/** The holes, in the order the share writes them. */
export const HOLES = ["NFL", "NBA", "MLB"] as const;
/** The most a day scores. */
export const MAX = HOLE_MAX * HOLES.length;

const HOLE = String.raw`(\d{1,3})`;
const SHARE = new RegExp(
  String.raw`^⛳ Closest To The Pin · ${SHARE_DATE_PATTERN}\n🏈 NFL: ${HOLE}\n🏀 NBA: ${HOLE}\n⚾ MLB: ${HOLE}\nTotal: (\d{1,3}) / ${MAX}(?=[ \n]|$)`,
  "gimu",
);
/** The link, on the next line (sticky). */
const LINK = /\n(?:https?:\/\/)?(?:www\.)?closest2thepin\.app\/?(?=\n|$)/iuy;

/** Finds every Closest To The Pin share in normalized message text. */
export function parse(text: string): Share<ClosestToThePinMeta>[] {
  const shares: Share<ClosestToThePinMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, month, day, year, ...numbers] = match;
    const date = toShareDate(month, day, year);
    const [nfl, nba, mlb, total] = numbers.map(Number);
    const holes = [nfl, nba, mlb].filter((hole) => hole !== undefined);
    const score = total ?? 0;
    if (
      !date ||
      holes.length !== HOLES.length ||
      holes.some((hole) => hole > HOLE_MAX) ||
      holes.reduce((sum, hole) => sum + hole, 0) !== score
    ) {
      continue;
    }
    let end = match.index + match[0].length;
    LINK.lastIndex = end;
    const link = LINK.exec(text);
    if (link) end += link[0].length;
    shares.push({
      start: match.index,
      end,
      puzzle: date,
      raw: `${score} / ${MAX}`,
      solved: true,
      perfect: score === MAX,
      rounds: holes.map((value): Round => ({ value, max: HOLE_MAX })),
      meta: { score },
    });
  }
  return shares;
}
