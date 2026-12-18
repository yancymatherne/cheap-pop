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

const tiers = (name: string) =>
  parseFixture(name)
    .shares[0]?.rounds?.map((round) => round.tier)
    .join("");

const withRounds = (rounds: string) =>
  game.parse(`Dec. 7, 2026\nT I G H T R O P E\n${rounds}\nMy Score: 900`);

describe("tightrope", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 9, day: 11, year: 2026 },
      raw: "2160",
      solved: true,
      perfect: false,
      meta: { score: 2160 },
    });
    expect(tiers("plain.txt")).toBe("✅✅✅✅✅✅✅💔✅");
    expect(share && game.points.of(share)).toBeCloseTo(80, 1);
    expect(share && game.score.of(share)).toBe(2160);
    expect(game.score).toMatchObject({ label: "score", max: 2700 });
    expect(share && botch(share)).toBe(false);
  });

  test("nine ✅ is perfect", () => {
    expect(parseFixture("perfect.txt").shares[0]).toMatchObject({ solved: true, perfect: true });
  });

  test("three 💔 is a loss and a botch; questions not reached are not rounds", () => {
    const [share] = parseFixture("lost-with-link.txt").shares;

    expect(share).toMatchObject({ solved: false, perfect: false, meta: { score: 990 } });
    expect(tiers("lost-with-link.txt")).toBe("✅✅✅✅💔💔✅💔");
    expect(share && botch(share)).toBe(true);
    expect(parseFixture("lost-on-last.txt").shares[0]?.solved).toBe(false);
    expect(tiers("zero.txt")).toBe("💔💔💔");
  });

  test("takes the link, and leaves a comment out", () => {
    const link = parseFixture("lost-with-link.txt");
    const comment = parseFixture("comment-after.txt");

    expect(link.text.slice(link.shares[0]?.start, link.shares[0]?.end)).toMatch(
      /My Score: 990\nhttps:\/\/www\.britannica\.com\/quiz\/tightrope$/,
    );
    expect(comment.text.slice(comment.shares[0]?.start, comment.shares[0]?.end)).toMatch(
      /^Tightrope, .*My Score: 2440$/s,
    );
  });

  test("starts at the date when there is no title, and needs no blank lines", () => {
    const { text, shares } = parseFixture("no-title-no-blanks.txt");

    expect(text.slice(shares[0]?.start, shares[0]?.end)).toMatch(/^Sep\. 11, 2026\n.*1990$/s);
  });

  test("starts after another game's share in the same message", () => {
    const { text, shares } = parseFixture("with-geohistory.txt");

    expect(shares).toHaveLength(1);
    expect(text.slice(shares[0]?.start)).toMatch(/^Tightrope, a daily trivia game/);
  });

  test("a share without its date counts for the day it was posted", () => {
    expect(parseFixture("no-date.txt").shares[0]).toMatchObject({
      puzzle: { posted: true },
      raw: "2160",
    });
  });

  test("skips a misread date line, and chat that is not a share", () => {
    expect(
      game.parse("Feb 30, 2026\nT I G H T R O P E\n✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ 🎉\nMy Score: 900"),
    ).toEqual([]);
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
    expect(game.parse("nice one, 4/6 for me today")).toEqual([]);
  });

  test("needs nine answers and an ending", () => {
    expect(withRounds("✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ 🎉")).toEqual([]);
    expect(withRounds("✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅")).toEqual([]);
    expect(withRounds("✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ 🎉")).toHaveLength(1);
  });

  test("points stop at 100 for a score above the assumed 2,700", () => {
    const [share] = game.parse("T I G H T R O P E\n✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ 🎉\nMy Score: 2800");

    expect(share && game.points.of(share)).toBe(100);
  });
});

test("a lost game is never perfect", () => {
  const [share] = withRounds("✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ ✅ 🤕");

  expect(share).toMatchObject({ solved: false, perfect: false });
});
