import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import { isBotch } from "../points";
import game from ".";

/** Whether a share is a botch once scored, as ingest and the rating see it. */
const botch = (share: Parameters<typeof game.points.of>[0]) =>
  isBotch({ solved: share.solved, points: game.points.of(share) });

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: game.parse(text) };
}

const withRows = (...rows: string[]) => game.parse(`Connections\nPuzzle #1275\n${rows.join("\n")}`);

describe("connections", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("purple-first-two-mistakes.txt").shares;

    expect(share).toMatchObject({
      puzzle: { number: 1196 },
      raw: "2 mistakes",
      solved: true,
      perfect: false,
      attempts: 6,
      meta: { mistakes: 2, groupOrder: ["purple", "yellow", "green", "blue"] },
    });
    expect(share?.rounds?.[2]).toEqual({ tier: "🟩🟩🟦🟩" });
    expect(share && game.points.of(share)).toBeCloseTo(66.7, 1);
    expect(share && game.score.of(share)).toBe(2);
    expect(share && botch(share)).toBe(false);
  });

  test("a fail counts as four mistakes; one group found of five guesses is 20 points, a botch", () => {
    const [share] = parseFixture("failed-one-group.txt").shares;

    expect(share).toMatchObject({
      raw: "not solved",
      solved: false,
      perfect: false,
      meta: { mistakes: 4, groupOrder: ["green"] },
    });
    expect(share && game.points.of(share)).toBe(20);
    expect(share && game.score.of(share)).toBe(4);
    expect(share && botch(share)).toBe(true);
  });

  test("points are correct guesses out of guesses: 100, 80, 67, 57 by mistakes", () => {
    const wrong = "🟨🟩🟦🟪";
    const groups = ["🟨🟨🟨🟨", "🟩🟩🟩🟩", "🟦🟦🟦🟦", "🟪🟪🟪🟪"];
    const points = [0, 1, 2, 3].map((n) => {
      const [share] = withRows(...Array<string>(n).fill(wrong), ...groups);
      return share && Math.round(game.points.of(share));
    });

    expect(points).toEqual([100, 80, 67, 57]);
  });

  test("needs a whole game: four groups, or four mistakes", () => {
    expect(withRows("🟨🟨🟨🟨", "🟩🟩🟩🟩", "🟦🟦🟦🟦")).toEqual([]);
    expect(withRows("🟨🟩🟦🟪", "🟨🟩🟦🟪", "🟨🟩🟦🟪", "🟨🟨🟨🟨")).toEqual([]);
  });

  test("stops at seven rows, so a following grid of the same squares is not read", () => {
    const wrong = "🟨🟩🟦🟪";
    const [share] = withRows(
      wrong,
      wrong,
      wrong,
      "🟨🟨🟨🟨",
      "🟩🟩🟩🟩",
      "🟦🟦🟦🟦",
      "🟪🟪🟪🟪",
      "🟨🟨🟨🟨",
    );

    expect(share?.attempts).toBe(7);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(game.parse("Connections\nPuzzle #1275\nno grid today")).toEqual([]);
  });

  test("stops at the end of the game: rows typed under it are not part of the share", () => {
    const grid = "🟨🟨🟨🟨\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪";
    const [share] = game.parse(`Connections\nPuzzle #1275\n${grid}\n🟪🟪🟪🟪`);

    expect(share).toMatchObject({ raw: "0 mistakes", perfect: true, attempts: 4 });
    expect(share?.end).toBe(`Connections\nPuzzle #1275\n${grid}`.length);
  });
});
