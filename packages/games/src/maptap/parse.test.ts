import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import { isBotch } from "../points";
import game from ".";
import { weightedScore } from "./parse";

/** Whether a share is a botch once scored, as ingest and the rating see it. */
const botch = (share: Parameters<typeof game.points.of>[0]) =>
  isBotch({ solved: share.solved, points: game.points.of(share) });

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: game.parse(text) };
}

const withRounds = (rounds: string) =>
  game.parse(`www.maptap.gg December 7\n${rounds}\nFinal score: 900`);

describe("maptap", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 10, day: 23 },
      raw: "878",
      solved: true,
      perfect: false,
      rounds: [
        { value: 84, max: 100, tier: "😁" },
        { value: 87, max: 100, tier: "🎓" },
        { value: 91, max: 100, tier: "👑" },
        { value: 78, max: 100, tier: "🌞" },
        { value: 97, max: 100, tier: "🔥" },
      ],
      meta: { score: 878 },
    });
    expect(share && game.points.of(share)).toBeCloseTo(87.8, 1);
    expect(share && game.score.of(share)).toBe(878);
    expect(share && botch(share)).toBe(false);
  });

  test("the final score weighs the rounds 1, 1, 2, 3, 3", () => {
    expect(weightedScore([84, 87, 91, 78, 97])).toBe(878);
    expect(weightedScore([100, 100, 100, 100, 100])).toBe(1000);
  });

  test("works the score out from the rounds when the final line is missing", () => {
    expect(parseFixture("no-final.txt").shares[0]?.meta).toEqual({ score: 719 });
  });

  test("ignores a typed final score: the rounds decide", () => {
    const text = "www.maptap.gg December 7\n87🎓 87🎓 75😂 91👑 85💫\nfinal score: 9999";
    const [share] = game.parse(text);

    expect(share?.meta).toEqual({ score: 852 });
    expect(share?.end).toBe(text.length);
  });

  test("the group's lowest score, 559, is 55.9 points: not a botch", () => {
    const [share] = parseFixture("lowest-score.txt").shares;

    expect(share && game.points.of(share)).toBeCloseTo(55.9, 1);
    expect(share && botch(share)).toBe(false);
  });

  test("perfect is 100 in every round", () => {
    expect(withRounds("100🎯 100🎯 100🎯 100🎯 100🎯")[0]?.perfect).toBe(true);
    expect(withRounds("100🎯 100🎯 100🎯 100🎯 99🔥")[0]?.perfect).toBe(false);
  });

  test("needs five rounds of 0 to 100, each with at most one emoji", () => {
    expect(withRounds("84 87 91 78")).toEqual([]);
    expect(withRounds("84 87 91 78 97 90")).toEqual([]);
    expect(withRounds("84 87 101 78 97")).toEqual([]);
    expect(withRounds("84😁😁 87 91 78 97")).toEqual([]);
    expect(withRounds("84x 87 91 78 97")).toEqual([]);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(game.parse("maptap 878 today")).toEqual([]);
  });
});

test("a comment typed after the rounds ends the share there", () => {
  const text = "www.maptap.gg December 7\n87🎓 87🎓 75😂 91👑 85💫 not bad\nFinal score: 852";
  const [share] = game.parse(text);

  expect(share?.meta).toEqual({ score: 852 });
  expect(text.slice(share?.start, share?.end)).toBe(
    "www.maptap.gg December 7\n87🎓 87🎓 75😂 91👑 85💫",
  );
});

test("a round's tier is one emoji and nothing else", () => {
  expect(withRounds("87abc🎓 87 75 91 85")).toEqual([]);
});
