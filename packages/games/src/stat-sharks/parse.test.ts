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

describe("stat-sharks", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the date, statistic, score and points, and takes the circles and link", () => {
    const { text, shares } = parseFixture("typical.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { year: 2026, month: 9, day: 22 },
      raw: "4/10",
      solved: true,
      perfect: false,
      meta: { score: 4, statistic: "Home Runs" },
    });
    expect(share && game.points.of(share)).toBe(40);
    expect(share && game.score.of(share)).toBe(4);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("a comment after the link is left out", () => {
    const { text, shares } = parseFixture("link-then-comment.txt");
    expect(shares[0] && text.slice(shares[0].end)).toBe("\nbaseball is not my sport");
  });

  test("0/10 is a botch; 10/10 is perfect and 100 points", () => {
    const [zero] = parseFixture("zero.txt").shares;
    const [ten] = parseFixture("perfect.txt").shares;

    expect(zero && isBotch({ solved: zero.solved, points: game.points.of(zero) })).toBe(true);
    expect(ten?.perfect).toBe(true);
    expect(ten && game.points.of(ten)).toBe(100);
  });

  test("circles that disagree with the score are not taken", () => {
    const [share] = game.parse("Stat Sharks (2026-09-22)\nStatistic: Hits\n\n3/10\n🟢🔴");
    expect(share?.end).toBe("Stat Sharks (2026-09-22)\nStatistic: Hits\n\n3/10".length);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
    expect(game.parse("nice one, 4/10 for me today")).toEqual([]);
  });
});
