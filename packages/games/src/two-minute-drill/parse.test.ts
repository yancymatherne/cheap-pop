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

describe("two-minute-drill", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("a win is a solve scored on the share it beat, and the link ends the share", () => {
    const { text, shares } = parseFixture("win.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { number: 6 },
      raw: "W · better than 65%",
      solved: true,
      perfect: false,
      meta: { betterThan: 65, beatCoach: true },
    });
    expect(share && game.points.of(share)).toBe(65);
    expect(share && game.score.of(share)).toBe(65);
    expect(share && text.slice(share.end)).toBe("");
  });

  test("a loss is a fail and a botch; the comment after the link is left out", () => {
    const { text, shares } = parseFixture("loss.txt");
    const [share] = shares;

    expect(share?.solved).toBe(false);
    expect(share?.meta?.beatCoach).toBe(false);
    expect(share && isBotch({ solved: share.solved, points: game.points.of(share) })).toBe(true);
    expect(share && text.slice(share.end)).toBe("\n\nugh");
  });

  test("every call the best one is perfect", () => {
    expect(parseFixture("perfect.txt").shares[0]?.perfect).toBe(true);
  });

  test("two drives with one lost are a fail", () => {
    const [share] = parseFixture("two-drives.txt").shares;

    expect(share).toMatchObject({ raw: "W L · better than 50%", solved: false });
  });

  test("finds nothing in chat that is not a share", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
