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

describe("time-machine", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the date, the guesses, points and score, and takes the rows and link", () => {
    const { text, shares } = parseFixture("typical.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { year: 2026, month: 9, day: 22 },
      raw: "4/6",
      solved: true,
      perfect: false,
      attempts: 4,
    });
    expect(share && game.points.of(share)).toBe(50);
    expect(share && game.score.of(share)).toBe(4);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("a first guess is perfect and 100 points; a comment after the rows is left out", () => {
    const { text, shares } = parseFixture("first-guess.txt");
    const [share] = shares;

    expect(share?.perfect).toBe(true);
    expect(share && game.points.of(share)).toBe(100);
    expect(share && text.slice(share.end)).toBe("\n\nfirst try!");
  });

  test("X/6 is a fail: 0 points, a botch, scored one past the last guess", () => {
    const [share] = parseFixture("fail.txt").shares;

    expect(share).toMatchObject({ solved: false, attempts: 6 });
    expect(share && game.points.of(share)).toBe(0);
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
    expect(share && game.score.of(share)).toBe(7);
  });

  test("finds the share after another game's in the same message", () => {
    expect(parseFixture("after-another-game.txt").shares).toHaveLength(1);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
    expect(game.parse("nice one, 4/6 for me today")).toEqual([]);
  });
});
