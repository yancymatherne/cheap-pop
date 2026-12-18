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

describe("digit-party", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("most-points.txt").shares;

    expect(share).toMatchObject({
      puzzle: { number: 1326 },
      raw: "96%",
      solved: true,
      perfect: false,
      meta: { points: 255, percent: 96 },
    });
    expect(share && game.points.of(share)).toBe(96);
    expect(share && game.score.of(share)).toBe(96);
    expect(share && botch(share)).toBe(false);
  });

  test("100% is perfect and 100 points; a low 69% is 69 points, not a botch", () => {
    const [perfect] = parseFixture("perfect.txt").shares;
    const [low] = parseFixture("low-then-comment.txt").shares;

    expect(perfect?.perfect).toBe(true);
    expect(perfect && game.points.of(perfect)).toBe(100);
    expect(low && game.points.of(low)).toBe(69);
    expect(low && botch(low)).toBe(false);
  });

  test("starts at the grid, and only at rows straight above the day line", () => {
    const { text, shares } = parseFixture("after-connections.txt");

    expect(text.slice(shares[0]?.start).startsWith("🟩🟩🟦🟧🟧\n")).toBe(true);
  });

  test("needs the grid or the link beside the day line", () => {
    expect(game.parse("day 1302: 128 points 90%")).toEqual([]);
    expect(game.parse("🟪🟪🟫🟫🟦\nday 1302: 128 points 90%")).toHaveLength(1);
  });

  test("refuses a percent over 100", () => {
    expect(game.parse("day 1302: 128 points 190%\nhttps://digit.party/")).toEqual([]);
  });
});

test("a comment typed on the day line ends the share there", () => {
  const grid = "🟦🟦🟦⬜⬜\n🟦🟦🟦🟦🟥\n🟪🟪🟪🟥🟥\n🟪🟪🟩🟩🟧\n🟪🟪🟩🟧🟧\n";
  const text = `${grid}day 1326: 255 points 96% close one\nhttps://digit.party/`;
  const [share] = game.parse(text);

  expect(share?.meta).toMatchObject({ percent: 96 });
  expect(text.slice(share?.start, share?.end)).toBe(`${grid}day 1326: 255 points 96%`);
});
