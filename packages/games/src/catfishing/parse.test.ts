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

describe("catfishing", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points and score", () => {
    const [share] = parseFixture("typical.txt").shares;

    expect(share).toMatchObject({
      puzzle: { number: 889 },
      raw: "3/10",
      solved: true,
      perfect: false,
      meta: { score: 3 },
    });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🐟🐈🐟🐟🐟🐈🐟🐟🐟🐈");
    expect(share && game.points.of(share)).toBe(30);
    expect(share && game.score.of(share)).toBe(3);
  });

  test("an egg is half a question, on the score and on its round", () => {
    const [share] = parseFixture("half-right.txt").shares;
    const egg = share?.rounds?.find((round) => round.tier === "🥚");

    expect(share?.meta).toEqual({ score: 3.5 });
    expect(share && game.points.of(share)).toBe(35);
    expect(egg && game.rounds?.of(egg)).toBe(50);
  });

  test("seasonal answers read as the usual ones: 🎅 right, ❄️ wrong", () => {
    const [share] = parseFixture("holiday.txt").shares;

    expect(share?.meta).toEqual({ score: 5 });
    expect(share?.rounds?.map((round) => round.tier).join("")).toBe("🐈🐟🐟🐈🐟🐈🐟🐈🐟🐈");
    expect(share && game.points.of(share)).toBe(50);
    expect(game.parse("catfishing.net\n#915 - 1/10\n🎅🏿❄❄❄❄\n❄❄❄❄❄")[0]?.rounds?.[0]?.tier).toBe(
      "🐈",
    );
  });

  test("rows that don't add up to the score are left out, and the share still counts", () => {
    const [share] = game.parse("catfishing.net\n#900 - 5/10\n🐈🐈🐈🐈🐈\n🐈🐟🐟🐟🐟\nnice");

    expect(share?.meta).toEqual({ score: 5 });
    expect(share?.rounds).toBeUndefined();
    expect(share?.end).toBe("catfishing.net\n#900 - 5/10\n🐈🐈🐈🐈🐈\n🐈🐟🐟🐟🐟".length);
  });

  test("0/10 is a botch; 10/10 is perfect and 100 points", () => {
    const [zero] = parseFixture("zero.txt").shares;
    const [ten] = game.parse("catfishing.net\n#900 - 10/10\n🐈🐈🐈🐈🐈\n🐈🐈🐈🐈🐈");

    expect(zero && botch(zero)).toBe(true);
    expect(ten?.perfect).toBe(true);
    expect(ten && game.points.of(ten)).toBe(100);
  });

  test("the rows are taken only as two full rows straight under the score line", () => {
    expect(game.parse("catfishing.net\n#900 - 5/10\n🐈🐈🐈🐈🐈")[0]?.rounds).toBeUndefined();
    expect(
      game.parse("catfishing.net\n#900 - 5/10\n\n🐈🐈🐈🐈🐈\n🐟🐟🐟🐟🐟")[0]?.rounds,
    ).toBeUndefined();
    expect(
      game.parse("catfishing.net\n#900 - 5/10\n🐈🐈🐈🐈🐈\n🐟🐟🐟🐟🐟 yes")[0]?.rounds,
    ).toBeUndefined();
  });

  test("refuses a score over 10, and anything not under the domain line", () => {
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
    expect(game.parse("#900 - 5/10\n🐈🐈🐈🐈🐈\n🐟🐟🐟🐟🐟")).toEqual([]);
  });
});
