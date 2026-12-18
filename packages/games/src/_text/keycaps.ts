/**
 * Keycap digits: numbers written as emoji, such as `1️⃣2️⃣` for 12.
 *
 * A keycap is a digit, an optional variation selector (U+FE0F) and the combining
 * keycap (U+20E3). Multi-digit numbers are consecutive keycaps. `🔟` is a single
 * emoji for ten.
 *
 * @see docs/research/07-game-catalog.md
 */

/** Regex source for a number in keycaps, such as `1️⃣2️⃣` or `🔟`. */
export const KEYCAPS_PATTERN = String.raw`(?:[0-9]️?⃣|🔟)+`;
const KEYCAP_RUN = new RegExp(KEYCAPS_PATTERN, "gu");
const KEYCAP = /([0-9])️?⃣|🔟/gu;

function digitsOf(run: string): string {
  return run.replace(KEYCAP, (_match, digit: string | undefined) => digit ?? "10");
}

/**
 * Reads a number written entirely in keycaps, ignoring surrounding spaces.
 *
 * @returns The number, or `null` if the text is anything other than keycap digits.
 */
export function keycapNumber(text: string): number | null {
  const trimmed = text.trim();
  const [run] = trimmed.match(KEYCAP_RUN) ?? [];
  if (run === undefined || run !== trimmed) return null;
  return Number(digitsOf(run));
}
