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

describe("qb-dimes", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the number, rating and dimes, and takes the link but not the comment", () => {
    const { text, shares } = parseFixture("typical.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { number: 3 },
      raw: "53.0",
      solved: true,
      perfect: false,
      meta: { rating: 53, dimes: 1, picks: 1, title: "Scout team" },
    });
    expect(share && game.points.of(share)).toBeCloseTo(33.5, 1);
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
    expect(share && game.score.of(share)).toBe(53);
    expect(share && text.slice(share.end)).toBe("\n\nthat pick hurt");
  });

  test("takes a link on the rating line", () => {
    const { text, shares } = parseFixture("link-on-rating-line.txt");

    expect(shares[0] && text.slice(shares[0].end)).toBe("");
  });

  test("takes Played like and Throwback, with a period inside a name", () => {
    const text =
      "Dimes No. 12\n🟡🟢🟢⚪🟢\n90.1 passer rating, 0 dimes. Starter. Played like Michael Penix Jr.. Throwback: Joe Montana.";

    expect(game.parse(text)[0]?.end).toBe(text.length);
  });

  test("158.3 is perfect and 100 points", () => {
    const [share] = parseFixture("perfect.txt").shares;

    expect(share?.perfect).toBe(true);
    expect(share && game.points.of(share)).toBe(100);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
