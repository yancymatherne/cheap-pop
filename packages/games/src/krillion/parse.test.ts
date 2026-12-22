import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import { isBotch } from "../points";
import game from ".";
import { TIER_POINTS, parse } from "./parse";

/** Whether a share is a botch once scored, as ingest and the rating see it. */
const botch = (share: Parameters<typeof game.points.of>[0]) =>
  isBotch({ solved: share.solved, points: game.points.of(share) });

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: game.parse(text) };
}

describe("krillion", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { number: 126 },
      raw: "265",
      solved: true,
      perfect: false,
      meta: { score: 265 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🏮🫧🦑🫧🫧🐟🦑");
    expect(share && game.points.of(share)).toBeCloseTo(37.9, 1);
    expect(share && game.score.of(share)).toBe(265);
    // 265 of 700 is under 40 points: the group's typical Krillion is a botch.
    expect(share && botch(share)).toBe(true);
  });

  test("under 40 points is a botch", () => {
    const [share] = parseFixture("lowest-no-blank-comment-under.txt").shares;

    expect(share && botch(share)).toBe(true);
  });

  test("refuses a total over 700, and a tier line that is not seven emoji", () => {
    expect(game.parse("Krillion #150 🦐\n800")).toEqual([]);
    expect(game.parse("Krillion #150 🦐\n300\n\n🐟🐟🐟")[0]?.rounds).toBeUndefined();
  });
});

test("reads the tiers when one is a look-alike emoji", () => {
  const [share] = game.parse("Krillion #126 🦐\n265\n\n◼🫧🦑🫧🫧🐟🦑");

  expect(share?.rounds?.map((round) => round.tier).join("")).toBe("⬛🫧🦑🫧🫧🐟🦑");
});

test("reads a 🌟, One in a Krillion, as a tier worth 100", () => {
  const [share] = parse("Krillion #160 🦐\n405\n\n🌟🏮🦑🐟🦑🦑🫧");
  expect(share?.rounds?.map((round) => round.tier)).toEqual([
    "🌟",
    "🏮",
    "🦑",
    "🐟",
    "🦑",
    "🦑",
    "🫧",
  ]);
  const tierPoints = share?.rounds?.reduce(
    (sum, round) => sum + (TIER_POINTS[round.tier ?? ""] ?? 0),
    0,
  );
  expect(tierPoints).toBe(share?.meta?.score);
});
