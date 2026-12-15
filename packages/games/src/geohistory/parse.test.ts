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

// The family's rules are tested with GeoSports; these cover what is GeoHistory's own.
describe("geohistory", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 10, day: 1 },
      raw: "922 / 1,000",
      solved: true,
      perfect: false,
      meta: { score: 922 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("📜📜🟢🟡🟢");
    expect(share && game.points.of(share)).toBeCloseTo(92.2, 1);
    expect(share && botch(share)).toBe(false);
    // The group's lowest score is still over 40 points.
    expect(botch(parseFixture("lowest-score.txt").shares[0]!)).toBe(false);
  });

  test("keeps the score when the rounds line is replaced by text", () => {
    const [share] = parseFixture("no-rounds.txt").shares;

    expect(share?.meta).toEqual({ score: 714 });
    expect(share?.rounds).toBeUndefined();
  });

  test("ends before the next GeoGame and does not read it", () => {
    const { text, shares } = parseFixture("next-game-no-blank.txt");

    expect(shares).toHaveLength(1);
    expect(text.slice(shares[0]?.end)).toMatch(/^\nGeoScreen/);
  });

  test("finds nothing in chat that is not a share", () => {
    expect(game.parse("nice one, 4/6 for me today")).toEqual([]);
    expect(game.parse("GeoHistory · Dec 7th was rough\n700 / 1,000 though")).toEqual([]);
  });
});
