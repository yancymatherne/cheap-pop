/**
 * Emoji helpers: splitting a row into emoji and treating look-alikes as equal.
 *
 * @see docs/research/07-game-catalog.md
 */
import { stripVariationSelectors } from "./normalize";

/**
 * Emoji that mean the same thing in a share, mapped to one form. Senders' keyboards
 * and a game's own versions differ in which they produce.
 */
const EQUIVALENT: Record<string, string> = {
  "✔": "✅",
  "☑": "✅",
  "✖": "❌",
  "❎": "❌",
  "◻": "⬜",
  "◽": "⬜",
  "▫": "⬜",
  "□": "⬜",
  "◼": "⬛",
  "◾": "⬛",
  "▪": "⬛",
  "■": "⬛",
};
const EQUIVALENT_PATTERN = new RegExp(`[${Object.keys(EQUIVALENT).join("")}]`, "gu");

/**
 * Rewrites emoji to one canonical form: variation selectors removed and look-alikes
 * unified (`✔️` and `☑` become `✅`, `◻️` becomes `⬜`).
 */
export function canonicalEmoji(text: string): string {
  return stripVariationSelectors(text).replace(
    EQUIVALENT_PATTERN,
    (match) => EQUIVALENT[match] ?? match,
  );
}

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;

/**
 * Splits text into its emoji, in canonical form, dropping everything else.
 *
 * Multi-part emoji (skin tones, joined sequences, flags, keycaps) stay whole, so
 * `"🟢🟡 🏆"` gives three items and `"👨‍👩‍👧"` gives one.
 */
export function splitEmoji(text: string): string[] {
  const found: string[] = [];
  for (const { segment } of graphemes.segment(text)) {
    if (EMOJI.test(segment)) found.push(canonicalEmoji(segment));
  }
  return found;
}
