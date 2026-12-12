import { describe, expect, test } from "vitest";
import { PUZZLE_NUMBER_PATTERN, puzzleNumber, readGrid } from "./nyt";

describe("nyt", () => {
  test.each([
    ["1275", 1275],
    ["1,275", 1275],
    ["12", 12],
  ])("reads the puzzle number %s", (text, number) => {
    expect(new RegExp(`^${PUZZLE_NUMBER_PATTERN}$`).exec(text)?.[1]).toBe(text);
    expect(puzzleNumber(text)).toBe(number);
  });

  test("does not take a misplaced comma as a number", () => {
    expect(new RegExp(`^${PUZZLE_NUMBER_PATTERN}$`).test("12,75")).toBe(false);
  });

  const squares = ["🟨", "🟩"];

  test("reads rows of the given width and squares, and ends where they stop", () => {
    const text = "head\n🟨🟩🟨🟩\n🟩🟩🟩🟩\nnot a row\n🟨🟨🟨🟨";
    const grid = readGrid(text, 4, { width: 4, squares, maxRows: 7 });

    expect(grid.rows).toEqual([
      ["🟨", "🟩", "🟨", "🟩"],
      ["🟩", "🟩", "🟩", "🟩"],
    ]);
    expect(text.slice(grid.end)).toBe("\nnot a row\n🟨🟨🟨🟨");
  });

  test("stops at a blank line, a wrong width, an unknown square or the row limit", () => {
    const options = { width: 4, squares, maxRows: 7 };

    expect(readGrid("h\n\n🟨🟨🟨🟨", 1, options).rows).toEqual([]);
    expect(readGrid("h\n🟨🟨🟨", 1, options).rows).toEqual([]);
    expect(readGrid("h\n🟨🟨🟨🟦", 1, options).rows).toEqual([]);
    expect(readGrid("h\n🟨🟨🟨🟨\n🟨🟨🟨🟨", 1, { ...options, maxRows: 1 }).rows).toHaveLength(1);
  });
});
