/**
 * Reads No-Huddle shares:
 *
 * ```
 * No-Huddle · Dec 20, 2026
 * Lost · 27 net yards · ahead of 9%
 * 🟩🟫🟥🟩⬜❌
 * https://playnohuddle.com/r/6rdFUEtz
 * ```
 *
 * A day is one drive of up to six snaps from your own 35: a touchdown (65 yards) wins it, and a
 * field goal after the fifth snap ties it. A win reads `Won in 3 snaps` and gives no yards, so it
 * is kept as 65; a tie or a loss gives the net yards gained. The header, with the date, and the
 * result line are required. One square per snap follows, then the player's result link; both are
 * part of the share when they come straight after. "Ahead of" is today's percentile, which
 * changes as more people play, so it is not kept.
 *
 * The squares, from the game's share code: the answer's rarity tier, 🟫 Household Name,
 * 🟩 Starter, 🟦 Sleeper, 🟪 Ball Knower, 🟨 Deep Cut; 🏈 a House Call (a touchdown from
 * anywhere); ⬜ a miss or throwaway; 🟥 out of time; 🥅 a field goal made, ❌ missed.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

export type NoHuddleMeta = {
  /** Net yards: what a tie or a loss gained, or a touchdown's 65 for a win. */
  yards: number;
  /** Snaps that were a House Call (🏈), a touchdown from wherever the ball was. */
  houseCalls: number;
};

/** The square for a House Call. */
export const HOUSE_CALL = "🏈";

/** Snaps in a drive. */
export const SNAPS = 6;
/** Yards from your own 35 to the end zone. */
export const TOUCHDOWN = 65;

const SHARE = new RegExp(
  String.raw`^No-Huddle · ${SHARE_DATE_PATTERN}\n(?:Won in ([1-6]) snaps?|(Tied|Lost) · (-?\d{1,3}) net yards?)(?: · ahead of \d{1,3}%)?$`,
  "gimu",
);
/** One square per snap, straight after the result line (sticky). */
const SNAP_ROW = /\n[🟫🟩🟦🟪🟨🏈⬜🟥🥅❌]{1,6}(?=\n|$)/uy;
/** The player's result link, straight after the squares (sticky). */
const LINK = /\n(?:https?:\/\/)?(?:www\.)?playnohuddle\.com\/r\/[A-Za-z0-9]+\/?(?=\n|$)/iuy;

/** Finds every No-Huddle share in normalized message text. */
export function parse(text: string): Share<NoHuddleMeta>[] {
  const shares: Share<NoHuddleMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, monthName, dayText, yearText, snaps, outcome, yards] = match;
    const date = toShareDate(monthName, dayText, yearText);
    if (date === null) continue;
    const won = snaps !== undefined;
    let end = match.index + match[0].length;
    SNAP_ROW.lastIndex = end;
    const row = SNAP_ROW.exec(text);
    const houseCalls = row
      ? splitEmoji(row[0]).filter((square) => square === HOUSE_CALL).length
      : 0;
    if (row) {
      end += row[0].length;
      LINK.lastIndex = end;
      const link = LINK.exec(text);
      if (link) end += link[0].length;
    }
    shares.push({
      start: match.index,
      end,
      puzzle: date,
      raw: won ? `Won in ${snaps} snaps` : `${outcome}, ${yards} yards`,
      solved: won || outcome === "Tied",
      perfect: won,
      ...(won && { attempts: Number(snaps) }),
      meta: { yards: won ? TOUCHDOWN : Number(yards), houseCalls },
    });
  }
  return shares;
}
