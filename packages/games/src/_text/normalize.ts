/**
 * Text clean-up applied to a message before any parser sees it.
 *
 * Shares arrive with trailing spaces, runs of spaces, re-wrapped lines, invisible
 * marks and emoji that differ only in a presentation code point. Parsers match against
 * the normalized text, so each one can be written for a single tidy form.
 *
 * @see docs/research/07-game-catalog.md
 */

/** Variation selectors: they pick text or emoji presentation and carry no meaning. */
const VARIATION_SELECTORS = /[︎️]/g;
/** Zero-width and direction marks, and a byte-order mark. */
const INVISIBLE = /[​‌‎‏‪-‮⁠⁦-⁩﻿]/g;
/** Every kind of horizontal space other than a plain one. */
const ODD_SPACES = /[\t   -   　]/g;

/**
 * Removes variation selectors, so `⬜️` equals `⬜` and `✔️` equals `✔`.
 *
 * The zero-width joiner is kept: it holds multi-part emoji together.
 */
export function stripVariationSelectors(text: string): string {
  return text.replace(VARIATION_SELECTORS, "");
}

/**
 * Normalizes a message for parsing.
 *
 * - Line ends become `\n`.
 * - Variation selectors and invisible marks are removed.
 * - Every kind of space becomes a plain space, runs of spaces become one, and each
 *   line is trimmed.
 * - Curly quotes and apostrophes become straight ones.
 * - Runs of blank lines become one blank line; leading and trailing ones are dropped.
 *
 * Line breaks are otherwise kept: parsers use them to tell where a share ends.
 */
export function normalizeText(text: string): string {
  return stripVariationSelectors(text)
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(INVISIBLE, "")
    .replace(ODD_SPACES, " ")
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .split("\n")
    .map((line) => line.replace(/ {2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
