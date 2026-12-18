/**
 * Reads The Loop shares (Britannica):
 *
 * ```
 * THE LOOP
 * Salvador Dalí: Dec 7 ✅
 * 🟢🟢🟢🟢⚪
 * https://www.britannica.com/games/loop
 * ```
 *
 * The second line is the day's subject, the date and ✅, or ❌ for a fail. The circles
 * are attempts left when the player got it: five greens is right first time, one green is
 * right on the fifth attempt, and a fail is five white. Older shares put the link on the
 * circles line, after a space. Header, subject line and circles are required.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

export type TheLoopMeta = {
  /** The day's subject, such as `Salvador Dalí`. */
  subject: string;
};

/** Attempts a player has. */
export const ATTEMPTS = 5;

const HEADER = new RegExp(
  `^THE LOOP\\n([^\\n]{1,40}): ${SHARE_DATE_PATTERN} (✅|❌)\\n(🟢{0,5}⚪{0,5})(?![🟢⚪])`,
  "gimu",
);
const LINK = /^ ?(?:https?:\/\/)?(?:www\.)?britannica\.com\/games\/loop(?:\/\d+)?\/?$/iu;

/**
 * Where the share ends: after a link on the rest of the circles line or on the next line,
 * or straight after the circles. Other text on the circles line is a comment.
 */
function shareEnd(text: string, from: number): number {
  const stop = text.indexOf("\n", from);
  const rest = text.slice(from, stop === -1 ? undefined : stop);
  if (rest !== "") return LINK.test(rest) ? from + rest.length : from;
  if (stop === -1) return from;
  const nextStop = text.indexOf("\n", stop + 1);
  const next = text.slice(stop + 1, nextStop === -1 ? undefined : nextStop);
  return LINK.test(next) ? stop + 1 + next.length : from;
}

/** Finds every The Loop share in normalized message text. */
export function parse(text: string): Share<TheLoopMeta>[] {
  const shares: Share<TheLoopMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const puzzle = toShareDate(match[2], match[3], match[4]);
    const solved = match[5] === "✅";
    const circles = splitEmoji(match[6] ?? "");
    if (!puzzle || circles.length !== ATTEMPTS) continue;
    const end = shareEnd(text, match.index + match[0].length);
    const left = circles.filter((circle) => circle === "🟢").length;
    // A solve leaves at least one green; a fail leaves none.
    if (solved !== left > 0) continue;
    const attempts = solved ? ATTEMPTS + 1 - left : ATTEMPTS;

    shares.push({
      start: match.index,
      end,
      puzzle,
      raw: solved ? (attempts === 1 ? "1st try" : `${attempts} tries`) : "not solved",
      solved,
      perfect: solved && attempts === 1,
      attempts,
      rounds: circles.map((tier) => ({ tier })),
      meta: { subject: match[1] ?? "" },
    });
  }
  return shares;
}
