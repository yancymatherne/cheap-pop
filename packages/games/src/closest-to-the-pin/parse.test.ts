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

describe("closest-to-the-pin", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the date, the three holes and the total", () => {
    const [share] = parseFixture("no-link.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 12, day: 23 },
      raw: "166 / 300",
      solved: true,
      perfect: false,
      rounds: [
        { value: 98, max: 100 },
        { value: 68, max: 100 },
        { value: 0, max: 100 },
      ],
      meta: { score: 166 },
    });
    expect(share && game.points.of(share)).toBeCloseTo(55.3, 1);
    expect(share && game.score.of(share)).toBe(166);
  });

  test("takes the link but not the comment after it", () => {
    const { text, shares } = parseFixture("link.txt");
    const [share] = shares;

    expect(share && text.slice(share.end)).toBe("\n\nnever heard of him");
    // 113 of 300 is 38 points, under 40.
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
  });

  test("ends the share before a comment on the total line", () => {
    const { text, shares } = parseFixture("comment-on-total.txt");

    expect(shares[0] && text.slice(shares[0].end)).toBe(" the MLB one was rough");
  });

  test("300 is perfect and 100 points", () => {
    const [share] = parseFixture("perfect.txt").shares;

    expect(share?.perfect).toBe(true);
    expect(share?.puzzle).toEqual({ month: 1, day: 4 });
    expect(share && game.points.of(share)).toBe(100);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
