import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import game from ".";

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: game.parse(text) };
}

describe("minute-cryptic", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the date and hints, and takes the link but not the comment", () => {
    const { text, shares } = parseFixture("typical.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { year: 2026, month: 9, day: 16 },
      raw: "1 hint",
      solved: true,
      perfect: false,
      hints: 1,
    });
    expect(share && game.points.of(share)).toBeCloseTo(90.9, 1);
    expect(share && game.score.of(share)).toBe(1);
    expect(share && text.slice(share.end)).toBe("\n\ngot it on the bus");
  });

  test("reads an early solver's line, and scores out of the circles the clue has", () => {
    const [share] = parseFixture("early-solver.txt").shares;

    expect(share).toMatchObject({ hints: 2, meta: { slots: 6 } });
    expect(share && game.points.of(share)).toBeCloseTo(66.7, 1);
  });

  test("reads a matched par", () => {
    expect(parseFixture("at-par.txt").shares[0]).toMatchObject({ hints: 2, meta: { slots: 9 } });
  });

  test("counts letters revealed (🟡) as hints taken", () => {
    const [share] = parseFixture("over-par.txt").shares;

    expect(share?.hints).toBe(6);
    expect(share && game.points.of(share)).toBeCloseTo(45.5, 1);
  });

  test("no hints is perfect and 100 points", () => {
    const [share] = parseFixture("no-hints.txt").shares;

    expect(share?.perfect).toBe(true);
    expect(share && game.points.of(share)).toBe(100);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
