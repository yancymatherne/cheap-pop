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

describe("no-huddle", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("a loss is a fail, scored on its yards out of 65; the comment after the link is left out", () => {
    const { text, shares } = parseFixture("loss.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { year: 2026, month: 12, day: 20 },
      raw: "Lost, 27 yards",
      solved: false,
      perfect: false,
      meta: { yards: 27, houseCalls: 0 },
    });
    expect(share && game.points.of(share)).toBeCloseTo(41.5, 1);
    expect(share && game.score.of(share)).toBe(27);
    expect(share && text.slice(share.end)).toBe("\n\nhad to throw one away");
  });

  test("a win is perfect, 100 points and 65 yards, with its snaps as attempts", () => {
    const { text, shares } = parseFixture("win.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      raw: "Won in 3 snaps",
      solved: true,
      perfect: true,
      attempts: 3,
    });
    expect(share && game.points.of(share)).toBe(100);
    expect(share && game.score.of(share)).toBe(65);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("counts House Calls", () => {
    expect(parseFixture("house-call.txt").shares[0]?.meta).toEqual({ yards: 65, houseCalls: 1 });
  });

  test("a tie is a solve, not perfect, scored on its yards", () => {
    const [share] = parseFixture("tie.txt").shares;

    expect(share).toMatchObject({ raw: "Tied, 31 yards", solved: true, perfect: false });
    expect(share && game.score.of(share)).toBe(31);
  });

  test("a loss of yards is 0 points and a botch, and keeps its yards as the score", () => {
    const [share] = parseFixture("lost-yards.txt").shares;

    expect(share && game.points.of(share)).toBe(0);
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
    expect(share && game.score.of(share)).toBe(-5);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
    expect(game.parse("nice one, 27 net yards for me today")).toEqual([]);
  });
});
