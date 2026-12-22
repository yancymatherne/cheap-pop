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

describe("kabloom", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the current format: category, title, time and both kinds of answer right", () => {
    const { text, shares } = parseFixture("timed-after-krillion.txt");
    const [share] = shares;

    expect(share).toMatchObject({
      puzzle: { number: 57 },
      raw: "8/8",
      solved: true,
      perfect: true,
      timeSec: 45,
      meta: { score: 8, category: "Movies", title: "Golden Summit", fasterThan: 91 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("⭐⭐⭐⭐⭐🧗🧗🧗");
    expect(share?.rounds?.map((round) => game.rounds?.of(round))).toEqual(Array(8).fill(100));
    expect(share && game.points.of(share)).toBe(100);
    expect(text.slice(share?.start, share?.end).endsWith("https://kabloom.io/b/57-8")).toBe(true);
  });

  test("a short climb is a fail, so a botch: 🌋 is the miss, ☁️ left out of the chart", () => {
    const [share] = parseFixture("short-climb.txt").shares;
    const [, , , , , , missed, unreached] = share?.rounds ?? [];

    expect(share).toMatchObject({
      solved: false,
      perfect: false,
      meta: { score: 6, category: "Video games" },
    });
    expect(share?.meta).not.toHaveProperty("title");
    expect(share && game.points.of(share)).toBe(75);
    expect(share && botch(share)).toBe(true);
    expect(missed && game.rounds?.of(missed)).toBe(0);
    expect(unreached && game.rounds?.of(unreached)).toBeUndefined();
  });

  test("the sentence is taken only with the link after it", () => {
    const { text, shares } = parseFixture("no-link.txt");

    expect(text.slice(shares[0]?.start, shares[0]?.end)).toBe(
      "Kabloom #52 · General knowledge 🌋 8/8 · Golden Summit\n🧗🧗🧗🧗🧗🧗🧗🧗👑",
    );
  });

  test("reads the early format, with no category", () => {
    const [share] = parseFixture("early.txt").shares;

    expect(share?.meta).toEqual({ score: 8, title: "Golden Summit" });
    expect(share?.rounds).toHaveLength(8);
  });

  test("🔥 is an answer right too, and 3/8 is a botch", () => {
    const [share] = parseFixture("fire.txt").shares;

    expect(share?.rounds?.map((round) => game.rounds?.of(round)).slice(0, 4)).toEqual([
      100, 100, 100, 0,
    ]);
    expect(share && game.points.of(share)).toBe(37.5);
    expect(share && botch(share)).toBe(true);
  });

  test("0/8 is a botch", () => {
    const [share] = game.parse("Kabloom #56 · Science 🌋 0/8\n🌋☁️☁️☁️☁️☁️☁️☁️");

    expect(share && botch(share)).toBe(true);
  });

  test("finds nothing in chat, and refuses a score over 8", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });
});
