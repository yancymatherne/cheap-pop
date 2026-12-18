import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { normalizeText } from "../_text";
import { isBotch } from "../points";
import geosports from ".";

/** Whether a share is a botch once scored, as ingest and the rating see it. */
const botch = (share: Parameters<typeof geosports.points.of>[0]) =>
  isBotch({ solved: share.solved, points: geosports.points.of(share) });

const dir = join(import.meta.dirname, "fixtures");
const fixtures = readdirSync(dir).filter((name) => name.endsWith(".txt"));

function parseFixture(name: string) {
  const text = normalizeText(readFileSync(join(dir, name), "utf8"));
  return { text, shares: geosports.parse(text) };
}

function withRounds(rounds: string) {
  return geosports.parse(`GeoSports · Dec 9th\n1,000 / 1,000\n${rounds}\nwww.geosports.app`)[0];
}

describe("GeoSports fixtures", () => {
  test.each(fixtures)("%s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({
      shares,
      texts: shares.map((share) => text.slice(share.start, share.end)),
    }).toMatchSnapshot();
  });
});

describe("GeoSports", () => {
  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("plain.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 12, day: 7 },
      raw: "693 / 1,000",
      solved: true,
      perfect: false,
      meta: { score: 693 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🟢🟡🟢🔴🟡");
    expect(share && geosports.points.of(share)).toBeCloseTo(69.3, 1);
    expect(share && geosports.score.of(share)).toBe(693);
    expect(geosports.score).toMatchObject({ label: "score", max: 1000 });
    expect(share && botch(share)).toBe(false);
  });

  test("the group's lowest score, 505, is 50.5 points: not a botch", () => {
    const [share] = parseFixture("lowest-score.txt").shares;

    expect(share && geosports.points.of(share)).toBeCloseTo(50.5, 1);
    expect(share && botch(share)).toBe(false);
  });

  test("ends the share before a comment that replaces the domain", () => {
    const { text, shares } = parseFixture("no-domain-comment.txt");

    expect(text.slice(shares[0]?.start, shares[0]?.end)).toBe(
      "GeoSports · Dec 7th\n637 / 1,000\n🟢🟡🟡🔴🟡",
    );
  });

  test("keeps the score when the rounds line is missing", () => {
    const [share] = parseFixture("no-rounds.txt").shares;

    expect(share?.meta).toEqual({ score: 707 });
    expect(share?.rounds).toBeUndefined();
  });

  test("ignores the other GeoGames and chat about scores", () => {
    expect(parseFixture("family-bundle.txt").shares).toHaveLength(1);
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });

  // Invented: no perfect GeoSports share has been seen yet.
  test("perfect is a score of 1,000, with or without the rounds line", () => {
    expect(withRounds("🏆🏆🏆🏆🏆")?.perfect).toBe(true);
    expect(geosports.parse("GeoSports · Dec 9th\n1,000 / 1,000")[0]?.perfect).toBe(true);
    expect(geosports.parse("GeoSports · Dec 9th\n999 / 1,000\n🏆🏆🏆🏆🏆")[0]?.perfect).toBe(false);
  });

  test("reads the score only as the game writes it", () => {
    const read = ["1,200", "12,345", "0,500", "1000", "1,0000"].filter(
      (score) => geosports.parse(`GeoSports · Dec 9th\n${score} / 1,000`).length > 0,
    );

    expect(read).toEqual([]);
    expect(geosports.parse("GeoSports · Dec 9th\n7 / 1,000")[0]?.meta).toEqual({ score: 7 });
  });

  test("takes the domain line with or without www.", () => {
    const ends = ["www.geosports.app", "geosports.app", "https://geosports.app/"].map((domain) => {
      const text = `GeoSports · Dec 9th\n700 / 1,000\n${domain}`;
      return geosports.parse(text)[0]?.end === text.length;
    });

    expect(ends).toEqual([true, true, true]);
  });

  test("rejects an impossible date and another game's round emoji", () => {
    expect(geosports.parse("GeoSports · Feb 30th\n700 / 1,000")).toEqual([]);
    expect(
      geosports.parse("GeoSports · Dec 9th\n700 / 1,000\n📜🟢🟢🟢🟢")[0]?.rounds,
    ).toBeUndefined();
  });

  test("reads ⚫, a round that scored 0, as a tier", () => {
    const [share] = geosports.parse("GeoSports · Dec 7th\n512 / 1,000\n🟢⚫🟡🏆🟡");

    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🟢⚫🟡🏆🟡");
  });

  test("finds two shares in one message", () => {
    const text = "GeoSports · Dec 8th\n719 / 1,000\n\nGeoSports · Dec 9th\n801 / 1,000";

    expect(geosports.parse(text).map((share) => share.puzzle)).toEqual([
      { month: 12, day: 8 },
      { month: 12, day: 9 },
    ]);
  });
});

test("a comment typed on the score line ends the share there", () => {
  const text = "GeoSports · Dec 7th\n693 / 1,000 ugh\n🟢🟡🟢🔴🟡";
  const [share] = geosports.parse(text);

  expect(share?.meta).toEqual({ score: 693 });
  expect(text.slice(share?.start, share?.end)).toBe("GeoSports · Dec 7th\n693 / 1,000");
  expect(geosports.parse("GeoSports · Dec 7th\n693 / 1,0000")).toEqual([]);
});
