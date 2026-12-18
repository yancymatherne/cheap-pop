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

/** The exact text of the fixture's first share. */
function shareText(name: string) {
  const { text, shares } = parseFixture(name);
  return text.slice(shares[0]?.start, shares[0]?.end);
}

describe("revealed", () => {
  // One snapshot per fixture: the shares found and the exact text each one covers.
  test.each(fixtures)("fixture %s", (name) => {
    const { text, shares } = parseFixture(name);

    expect({ shares, texts: shares.map((s) => text.slice(s.start, s.end)) }).toMatchSnapshot();
  });

  test("reads the shared fields, meta, points, score and botch", () => {
    const [share] = parseFixture("most-clues.txt").shares;

    expect(share).toMatchObject({
      puzzle: { month: 9, day: 23, year: 2026 },
      raw: "7 reveals & 4 hints",
      solved: true,
      perfect: false,
      hints: 4,
      meta: { reveals: 7, category: "Animals & Nature" },
    });
    // Every reveal and hint used, still solved: 1 of 16.
    expect(share && game.points.of(share)).toBe(6.25);
    expect(share && game.score.of(share)).toBe(15);
    expect(game).toMatchObject({ better: "lower", score: { label: "reveals + 2 × hints" } });
    expect(share && botch(share)).toBe(true);
  });

  test("a solve with no reveals or hints is perfect", () => {
    const [share] = parseFixture("perfect-link-same-line.txt").shares;

    expect(share).toMatchObject({ solved: true, perfect: true, hints: 0 });
    expect(share && game.points.of(share)).toBe(100);
  });

  test("a fail has no score, 0 points and is a botch", () => {
    const [share] = parseFixture("failed.txt").shares;

    expect(share).toMatchObject({ solved: false, perfect: false, raw: "not solved" });
    expect(share?.hints).toBeUndefined();
    expect(share && game.score.of(share)).toBeUndefined();
    expect(share && game.points.of(share)).toBe(0);
    expect(share && botch(share)).toBe(true);
  });

  test("takes the link on the result line or the next, and leaves comments out", () => {
    expect(shareText("perfect-link-same-line.txt")).toMatch(/Hints! https:\/\/\S+revealed$/);
    expect(shareText("failed-link-same-line.txt")).toMatch(/Can you\? https:\/\/\S+revealed$/);
    expect(shareText("numbered-link-next-line.txt")).toMatch(/Hints!\nhttps:\/\/\S+\/609$/);
    expect(shareText("failed-comment-same-line.txt")).toMatch(/I couldn't solve it\.$/);
    expect(shareText("comment-then-tightrope.txt")).toMatch(/Hints!$/);
  });

  test("reads every grid row, with or without blank lines", () => {
    expect(
      shareText("three-rows.txt")
        .split("\n")
        .filter((l) => l.startsWith("⬜")),
    ).toHaveLength(3);
    expect(parseFixture("no-blank-lines.txt").shares[0]).toMatchObject({
      raw: "4 reveals & 1 hint",
      hints: 1,
      meta: { reveals: 4 },
    });
  });

  test("reads a result line cut off after Hint", () => {
    expect(parseFixture("cut-off.txt").shares[0]).toMatchObject({
      hints: 2,
      meta: { reveals: 7 },
    });
  });

  test("needs the category, grid and result, and ignores chat", () => {
    const solved = "I solved it in 1⃣ Reveals & 0⃣ Hints!";

    expect(game.parse(`REVEALED: Dec 7, 2026\n⬜⬜⬜\n${solved}`)).toEqual([]);
    expect(game.parse(`REVEALED: Dec 7, 2026\nPlace:\n${solved}`)).toEqual([]);
    expect(game.parse(`REVEALED: Dec 7, 2026\nPlace:\n⬜⬜⬜\nNice one`)).toEqual([]);
    expect(parseFixture("not-a-share.txt").shares).toEqual([]);
  });

  test("stores only a category the game uses: the line is typed text that gets published", () => {
    const [share] = game.parse(
      "REVEALED: Dec 7, 2026\nCall me later:\n⬜⬜\nI solved it in 1⃣ Reveals & 0⃣ Hints!",
    );

    expect(share?.raw).toBe("1 reveal & 0 hints");
    expect(share?.meta).toEqual({ reveals: 1 });
  });
});

test("reads 🔟 in the counts", () => {
  const [share] = game.parse(
    "REVEALED: Oct 20, 2026\nPerson:\n⬜⬜\n\nI solved it in 🔟 Reveals & 0️⃣ Hints!",
  );

  expect(share?.meta).toMatchObject({ reveals: 10 });
});
