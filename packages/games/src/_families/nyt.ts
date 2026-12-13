/**
 * Helpers for the New York Times games: Connections, and later Wordle, Strands and the
 * Mini.
 *
 * Their shares name a puzzle number, written with a thousands comma once it passes 999
 * (`Puzzle #1,275`, `Wordle 1,275`), and most carry a grid of coloured squares, one guess
 * per row.
 *
 * @see docs/research/07-game-catalog.md
 */
import { splitEmoji } from "../_text";

/** Regex source for an NYT puzzle number, `1275` or `1,275`, as one capture group. */
export const PUZZLE_NUMBER_PATTERN = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;

/** A puzzle number as matched by {@link PUZZLE_NUMBER_PATTERN}. */
export function puzzleNumber(text: string): number {
  return Number(text.replaceAll(",", ""));
}

/** Grid rows read from a share, with where they end. */
export interface Grid {
  rows: string[][];
  /** Index just past the last row, or the `start` given when there are none. */
  end: number;
}

/**
 * Reads grid rows that follow the line ending at `start`: lines of exactly `width`
 * squares, each one of `squares`, up to `maxRows`. Stops at the first line that is not a
 * row, so a blank line or a comment ends the grid, and after the row for which `over`
 * (the game has ended) is true, so rows typed under a finished grid are not taken.
 */
export function readGrid(
  text: string,
  start: number,
  {
    width,
    squares,
    maxRows,
    over = () => false,
  }: {
    width: number;
    squares: readonly string[];
    maxRows: number;
    over?: (rows: readonly string[][]) => boolean;
  },
): Grid {
  const allowed = new Set(squares);
  const rows: string[][] = [];
  let end = start;
  while (rows.length < maxRows && !over(rows) && text[end] === "\n") {
    const stop = text.indexOf("\n", end + 1);
    const line = text.slice(end + 1, stop === -1 ? undefined : stop);
    const cells = splitEmoji(line);
    if (cells.length !== width || cells.join("") !== line) break;
    if (!cells.every((cell) => allowed.has(cell))) break;
    rows.push(cells);
    end += 1 + line.length;
  }
  return { rows, end };
}
