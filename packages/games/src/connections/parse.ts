/**
 * Reads Connections shares (NYT):
 *
 * ```
 * Connections
 * Puzzle #1275
 * 🟨🟩🟦🟩
 * 🟪🟪🟪🟪
 * 🟨🟨🟨🟨
 * 🟦🟦🟦🟦
 * 🟩🟩🟩🟩
 * ```
 *
 * There is no score: each row is a guess. A row of one colour is a group found, a mixed
 * row is a mistake, and the fourth mistake ends the game, so a share has 4 to 7 rows.
 * Solved is four groups found. The header, number and at least four rows are required;
 * the grid ends at the first line that is not a row.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { PUZZLE_NUMBER_PATTERN, puzzleNumber, readGrid } from "../_families/nyt";

/** Group colours, easiest first, as the share draws them. */
type Colour = "yellow" | "green" | "blue" | "purple";
const COLOURS = new Map<string, Colour>([
  ["🟨", "yellow"],
  ["🟩", "green"],
  ["🟦", "blue"],
  ["🟪", "purple"],
]);

export type ConnectionsMeta = {
  /** Mixed rows: 0 to 3 for a solve, 4 for a fail. */
  mistakes: number;
  /** The colours of the groups found, in the order found. Purple first is the flex. */
  groupOrder: Colour[];
};

/** Mistakes that end the game. */
export const MAX_MISTAKES = 4;
const GROUPS = 4;

const HEADER = new RegExp(String.raw`^Connections\nPuzzle #${PUZZLE_NUMBER_PATTERN}$`, "gmu");

function colourOf(row: string[]): Colour | null {
  const [first] = row;
  if (!first || !row.every((cell) => cell === first)) return null;
  return COLOURS.get(first) ?? null;
}

function count(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Finds every Connections share in normalized message text. */
export function parse(text: string): Share<ConnectionsMeta>[] {
  const shares: Share<ConnectionsMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const { rows, end } = readGrid(text, match.index + match[0].length, {
      width: GROUPS,
      squares: [...COLOURS.keys()],
      maxRows: GROUPS + MAX_MISTAKES - 1,
      // The game ends at four groups or four mistakes.
      over: (sofar) => {
        const groups = sofar.filter((row) => colourOf(row) !== null).length;
        return groups === GROUPS || sofar.length - groups === MAX_MISTAKES;
      },
    });
    const groupOrder = rows.map(colourOf).filter((colour) => colour !== null);
    const mistakes = rows.length - groupOrder.length;
    const solved = groupOrder.length === GROUPS;
    // A game ends at four groups or four mistakes. Anything else is not a whole share.
    if (!solved && mistakes !== MAX_MISTAKES) continue;

    shares.push({
      start: match.index,
      end,
      puzzle: { number: puzzleNumber(match[1] ?? "") },
      raw: solved ? count(mistakes, "mistake") : "not solved",
      solved,
      perfect: solved && mistakes === 0,
      attempts: rows.length,
      rounds: rows.map((row) => ({ tier: row.join("") })),
      meta: { mistakes, groupOrder },
    });
  }
  return shares;
}
