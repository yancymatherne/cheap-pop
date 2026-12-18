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

const withCircles = (mark: string, circles: string) =>
  game.parse(`THE LOOP\nOlives: Sep 11 ${mark}\n${circles}`);

describe("the-loop", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 9, day: 17 },
      raw: "2 tries",
      solved: true,
      perfect: false,
      attempts: 2,
      meta: { subject: "Space Shuttle" },
    });
    expect(share && game.points.of(share)).toBe(80);
    expect(share && game.score.of(share)).toBe(2);
    expect(share && botch(share)).toBe(false);
  });

  test("green circles are attempts left: five is first try, one is the fifth", () => {
    const shares = ["🟢🟢🟢🟢🟢", "🟢🟢🟢🟢⚪", "🟢🟢🟢⚪⚪", "🟢🟢⚪⚪⚪", "🟢⚪⚪⚪⚪"].map(
      (circles) => withCircles("✅", circles)[0],
    );

    expect(shares.map((share) => share?.attempts)).toEqual([1, 2, 3, 4, 5]);
    expect(shares.map((share) => share && game.points.of(share))).toEqual([100, 80, 60, 40, 20]);
    expect(shares[0]?.perfect).toBe(true);
  });

  test("a fail counts as 6 attempts, 0 points, and is a botch", () => {
    const [share] = parseFixture("failed.txt").shares;

    expect(share).toMatchObject({ raw: "not solved", solved: false, attempts: 5 });
    expect(share && game.points.of(share)).toBe(0);
    expect(share && game.score.of(share)).toBe(6);
    expect(share && botch(share)).toBe(true);
  });

  test("the mark and the circles must agree, and there must be five", () => {
    expect(withCircles("✅", "⚪⚪⚪⚪⚪")).toEqual([]);
    expect(withCircles("❌", "🟢⚪⚪⚪⚪")).toEqual([]);
    expect(withCircles("✅", "🟢🟢🟢🟢")).toEqual([]);
    expect(withCircles("✅", "⚪🟢🟢🟢🟢")).toEqual([]);
  });
});

test("six circles are not a share", () => {
  expect(withCircles("✅", "🟢🟢🟢🟢🟢🟢")).toEqual([]);
});
