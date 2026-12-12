/**
 * Reads Revealed shares (Britannica's daily picture puzzle):
 *
 * ```
 * REVEALED: Dec 7, 2026
 *
 * History & Society:
 * ⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️⬜️
 * ⬜️⬜️⬜️
 *
 * I solved it in 1️⃣ Reveals & 0️⃣ Hints!
 * ```
 *
 * The grid is the answer's blank letters, the same whether the player solved it or not,
 * so it carries no result. The result is the last line: reveals and hints in keycap
 * digits, or `I couldn't solve it.` A britannica.com link may follow, on the same line or
 * the next. Header, category, grid and result are required; an unknown category is not
 * stored.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { isBritannicaLink, nextLine, type Line } from "../_families/britannica";
import { SHARE_DATE_PATTERN, keycapNumber, toShareDate } from "../_text";

export type RevealedMeta = {
  /** Picture tiles uncovered before solving. Hints are the shared `hints` field. */
  reveals: number;
  /** The day's category, when it is one the game is known to use (see {@link CATEGORIES}). */
  category?: string;
};

/**
 * The categories the game uses. Only these are stored: the category line is typed text
 * that gets published, so anything else is left out (the share still counts).
 */
const CATEGORIES = new Set([
  "Person",
  "Place",
  "Animals & Nature",
  "Science & Tech",
  "Arts & Culture",
  "History & Society",
]);

const HEADER = new RegExp(`^REVEALED: ${SHARE_DATE_PATTERN}$`, "gimu");
const CATEGORY = /^([^:\n]{1,40}):$/u;
const GRID_ROW = /^(?:⬜️?)+$/u;
/** Keycap counts: digits with an optional variation selector and the keycap mark. */
const KEYCAPS = String.raw`((?:\d️?⃣)+)`;
const SOLVED = new RegExp(`^I solved it in ${KEYCAPS} Reveals? & ${KEYCAPS} Hints?!?`, "u");
const FAILED = /^I couldn['’]t solve it\.(?: Can you\?)?/u;
const LINK_PATH = /^games\/revealed(?:\/\d+)?$/u;

/** `1 reveal`, `2 reveals`. */
function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Whether `text` is a link to Revealed, with or without the puzzle number. */
function isRevealedLink(text: string): boolean {
  const path = text.replace(/^https?:\/\/(www\.)?britannica\.com\//i, "").replace(/\/$/, "");
  return path !== text && LINK_PATH.test(path) && isBritannicaLink(text, path);
}

/** Where the result line's share text ends: after a link on the same line or the next. */
function resultEnd(text: string, line: Line, matched: number): number {
  const rest = line.text.slice(matched).trim();
  if (rest !== "") return isRevealedLink(rest) ? line.end : line.start + matched;
  const next = nextLine(text, line.end);
  return next && next.start === line.end + 1 && isRevealedLink(next.text) ? next.end : line.end;
}

export function parse(text: string): Share<RevealedMeta>[] {
  const shares: Share<RevealedMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const puzzle = toShareDate(match[1], match[2], match[3]);
    const category = nextLine(text, match.index + match[0].length);
    const name = category && CATEGORY.exec(category.text)?.[1];
    if (!puzzle || !category || !name) continue;

    let line = nextLine(text, category.end);
    let rows = 0;
    while (line && GRID_ROW.test(line.text)) {
      rows += 1;
      line = nextLine(text, line.end);
    }
    if (!line || rows === 0) continue;

    const solved = SOLVED.exec(line.text);
    const failed = !solved && FAILED.exec(line.text);
    if (!solved && !failed) continue;
    const reveals = solved ? (keycapNumber(solved[1] ?? "") ?? 0) : 0;
    const hints = solved ? (keycapNumber(solved[2] ?? "") ?? 0) : 0;

    shares.push({
      start: match.index,
      end: resultEnd(text, line, (solved || failed || [""])[0].length),
      puzzle,
      raw: solved ? `${count(reveals, "reveal")} & ${count(hints, "hint")}` : "not solved",
      solved: Boolean(solved),
      perfect: Boolean(solved) && reveals === 0 && hints === 0,
      ...(solved && { hints }),
      meta: { reveals, ...(CATEGORIES.has(name) && { category: name }) },
    });
  }
  return shares;
}
