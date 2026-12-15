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

// The family's rules are tested with GeoSports; these cover what is GeoScreen's own.
describe("geoscreen", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("highest-score.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 10, day: 11 },
      raw: "994 / 1,000",
      solved: true,
      perfect: false,
      meta: { score: 994 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🎬🎬🎬🎬🟢");
    expect(share && game.points.of(share)).toBeCloseTo(99.4, 1);
    // The group's lowest score is still over 40 points.
    expect(botch(parseFixture("lowest-score.txt").shares[0]!)).toBe(false);
  });

  test("drops rounds that carry another GeoGame's emoji, keeping the score", () => {
    const { text, shares } = parseFixture("other-theme-rounds.txt");

    expect(shares[0]?.meta).toEqual({ score: 933 });
    expect(shares[0]?.rounds).toBeUndefined();
    expect(text.slice(shares[0]?.start, shares[0]?.end)).toBe("GeoScreen · Oct 10th\n933 / 1,000");
  });

  test("reads the GeoScreen share after a GeoHistory one", () => {
    const { shares } = parseFixture("after-geohistory.txt");

    expect(shares.map((share) => share.meta)).toEqual([{ score: 961 }]);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(game.parse("nice one, 4/6 for me today")).toEqual([]);
    expect(game.parse("GeoScreen · Dec 7th was rough\n700 / 1,000 though")).toEqual([]);
  });
});
