import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import { isBotch } from "../points";
import game from ".";

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: game.parse(text) };
}

describe("wordle", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the number, guesses and hard mode, and takes the rows", () => {
    const { text, shares } = parseFixture("hard-mode.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { number: 1933 },
      raw: "2/6*",
      solved: true,
      perfect: false,
      attempts: 2,
      meta: { hardMode: true },
    });
    expect(share && game.points.of(share)).toBeCloseTo(83.3, 1);
    expect(share && game.score.of(share)).toBe(2);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("leaves a comment after the rows out", () => {
    const { text, shares } = parseFixture("typical.txt");

    expect(shares[0]?.meta?.hardMode).toBe(false);
    expect(shares[0] && text.slice(shares[0].end)).toBe("\n\nphew");
  });

  test("X/6 is a fail: 0 points, a botch, scored one past the last guess", () => {
    const [share] = parseFixture("fail.txt").shares;

    expect(share).toMatchObject({ solved: false, attempts: 6 });
    expect(share && game.points.of(share)).toBe(0);
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
    expect(share && game.score.of(share)).toBe(7);
  });

  test("a first guess is perfect", () => {
    expect(parseFixture("first-guess.txt").shares[0]?.perfect).toBe(true);
  });

  test("reads no other app's Wordle, and nothing in chat that is not a share", () => {
    expect(parseFixture("bonus.txt").shares).toEqual([]);
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
