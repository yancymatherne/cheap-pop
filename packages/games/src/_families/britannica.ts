/**
 * Helpers for Britannica's daily games: Tightrope and Revealed. The Loop's share has no blank
 * lines to work around, so it reads its own.
 *
 * Their shares are several short parts (title, date, a body, a result line and a link)
 * separated by blank lines that players sometimes delete. These find the neighbouring
 * part of a share whatever the blank lines between, so each game's parser can anchor on
 * its most distinctive line and walk outwards.
 *
 * @see docs/research/07-game-catalog.md
 */

/** One line of normalized text, with where it starts and ends. */
export interface Line {
  text: string;
  start: number;
  /** Index just past the line, before its line break. */
  end: number;
}

/** The first non-blank line after the line that ends at `end`, or `null` when there is none. */
export function nextLine(text: string, end: number): Line | null {
  let start = end;
  while (text[start] === "\n") start += 1;
  if (start === end || start >= text.length) return null;
  const stop = text.indexOf("\n", start);
  return {
    text: text.slice(start, stop === -1 ? undefined : stop),
    start,
    end: stop === -1 ? text.length : stop,
  };
}

/** The last non-blank line before the line that starts at `start`, or `null` when there is none. */
export function previousLine(text: string, start: number): Line | null {
  let end = start;
  while (end > 0 && text[end - 1] === "\n") end -= 1;
  if (end === 0 || end === start) return null;
  const lineStart = text.lastIndexOf("\n", end - 1) + 1;
  return { text: text.slice(lineStart, end), start: lineStart, end };
}
/** Whether `line` is a link to the game at `path` on britannica.com, such as `quiz/tightrope`. */
export function isBritannicaLink(line: string, path: string): boolean {
  const url = line.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
  return url.toLowerCase() === `britannica.com/${path}`;
}
