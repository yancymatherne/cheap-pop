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

describe("moolbak", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the date, depth, answers and category, and takes the rows, line and link", () => {
    const { text, shares } = parseFixture("rock.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { month: 12, day: 18 },
      raw: "70 m",
      solved: true,
      perfect: false,
      attempts: 4,
      meta: { depth: 70, category: "Geography" },
    });
    expect(share && game.points.of(share)).toBe(70);
    expect(share && game.score.of(share)).toBe(70);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("leaves a comment after the link out", () => {
    const { text, shares } = parseFixture("gold.txt");

    expect(shares[0] && text.slice(shares[0].end)).toBe("\n\nso close");
  });

  test("takes a row where time ran out", () => {
    const { text, shares } = parseFixture("out-of-time.txt");

    expect(shares[0]).toMatchObject({ attempts: 5, meta: { depth: 60 } });
    expect(shares[0] && text.slice(shares[0].end)).toBe("");
  });

  test("the diamonds are perfect and 100 points", () => {
    const [share] = parseFixture("diamonds.txt").shares;

    expect(share?.perfect).toBe(true);
    expect(share && game.points.of(share)).toBe(100);
  });

  test("reads no Unlimited mine, and nothing in chat that is not a share", () => {
    expect(parseFixture("unlimited.txt").shares).toEqual([]);
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
