import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { games as registered } from "@cheap-pop/games";
import { readExport } from "../export/read";
import { unknownScores, type ReportMessage } from "./unknown";

const EXPORT = join(import.meta.dirname, "..", "fixtures", "exports", "unknown-games.txt");
const messages = readExport(readFileSync(EXPORT, "utf8"), {
  timeZone: "America/Los_Angeles",
}).messages;

/** One message per day, from different senders, at 9am Pacific. */
const posts = (text: string, days = [5, 6, 7]): ReportMessage[] =>
  days.map((day, i) => ({ tsUtc: `2026-12-0${day}T17:00Z`, sender: `s${i}`, text }));

/** The label the report gives a share posted on three days, redacting one private name. */
const label = (text: string) => unknownScores(posts(text), { names: ["Mel Jones"] })[0]?.label;

describe("the unknown-score report", () => {
  test("shows the unparsed games in a fixture export, most posted first", () => {
    // Every game in the fixture export has a parser now, so take Connections' away.
    const games = registered.filter((game) => game.id !== "connections");

    expect(unknownScores(messages, { games })).toEqual([
      { label: "Connections", count: 3, senders: 3, first: "2026-12-07", last: "2026-12-08" },
    ]);
    expect(unknownScores(messages)).toEqual([]);
  });

  test("the minimums can be changed: a game posted twice on one day shows only when allowed", () => {
    const games = registered.filter((game) => game.id !== "connections");
    const twice = messages.filter((message) => message.text.startsWith("Connections")).slice(0, 2);
    const oneDay = twice.map((message) => Object.assign({}, message, { tsUtc: twice[0]!.tsUtc }));

    expect(unknownScores(oneDay, { games })).toEqual([]);
    expect(unknownScores(oneDay, { games, minCount: 2, minDays: 1 }).map((g) => g.count)).toEqual([
      2,
    ]);
  });

  test("reads a share with blank lines as one: header above, score line below", () => {
    const tightrope =
      "Tightrope, a daily trivia game | Britannica\n\nDec. 7, 2026\n\n T I G H T R O P E\n✅ ✅ ✅ 💔 🎉\n\nMy Score: 1940";

    expect(unknownScores(posts(tightrope)).map((group) => [group.label, group.count])).toEqual([
      ["Tightrope, a daily trivia game | Britannica", 3],
    ]);
  });

  test("a share's last line is not the next share's header, and a dated header is not a last line", () => {
    const both =
      "REVEALED: Dec 7, 2026\n\nPlace:\n⬜⬜⬜⬜⬜\n\nI solved it in 1⃣ Reveals & 0⃣ Hints!\n\nTHE LOOP\n🔵🔵🟢🔴\n\nREVEALED: Dec 8, 2026\n\nPerson:\n⬜⬜⬜⬜⬜";

    // With no games registered, so Revealed counts as unknown.
    const groups = unknownScores(posts(both), { games: [] });
    expect(groups.map((group) => group.label)).toEqual(["REVEALED: ‹date›", "THE LOOP"]);
    expect(groups[0]?.count).toBe(6);
  });

  test("two unparsed shares in one message count as two", () => {
    const both = "Quordle 1,234 4/6\n⬛🟩🟨⬛⬛\n\nStrands #276\n🔵🔵🟡🔵";

    expect(unknownScores(posts(both)).map((group) => group.label)).toEqual([
      "Quordle N N/N",
      "Strands #N",
    ]);
  });

  test("a comment just above a share becomes its label, which the threshold drops", () => {
    // Dave's Connections in the fixture sits under "morning. two today": not counted.
    expect(unknownScores(messages, { games: [] })).toContainEqual(
      expect.objectContaining({ label: "Connections", count: 3 }),
    );
    const shares = [
      ...posts("Connections\nPuzzle #12", [5, 6]),
      ...posts("morning. two today\n\nConnections\nPuzzle #13", [7]),
    ];

    expect(unknownScores(shares)).toEqual([]);
  });

  test("keeps out shares a game reads, and comments that hold a score once", () => {
    const labels = unknownScores(messages, { games: [] }).map((group) => group.label);

    // With no games registered the GeoSports share is unknown too, but it was posted once.
    expect(labels).not.toContain("GeoSports · Dec Nth");
    expect(labels.join("\n")).not.toMatch(/beat that|lol|so close|morning/);
  });

  test("needs posts on more than one day: three Tightropes on one day are not enough", () => {
    expect(
      unknownScores(messages)
        .map((group) => group.label)
        .join("\n"),
    ).not.toContain("Tightrope");
    expect(unknownScores(posts("T I G H T\n✅ ✅ ✅ 💔 🎉"))).toHaveLength(1);
  });

  test("puts a dated game in one group, whatever the date", () => {
    const dated = [
      ...posts("GeoHistory · Oct 7th\n967 / 1,000", [5]),
      ...posts("GeoHistory · Nov 1st\n812 / 1,000", [6]),
      ...posts("GeoHistory · Dec 22nd\n700 / 1,000", [7]),
    ];

    // With no games registered, so GeoHistory counts as unknown.
    expect(unknownScores(dated, { games: [] }).map((group) => [group.label, group.count])).toEqual([
      ["GeoHistory · ‹date›", 3],
    ]);
  });

  test("needs three posts", () => {
    expect(unknownScores(posts("Quordle 1,234 4/6", [5, 6]))).toEqual([]);
    expect(unknownScores(posts("Quordle 1,234 4/6"))[0]?.label).toBe("Quordle N N/N");
  });

  test.each([
    ["an emoji grid", "Squares\n🟩🟨⬛🟩🟩"],
    ["a puzzle number", "Strands #276"],
    ["a fraction", "Quordle 1,234 4/6"],
    ["a score out of a total", "Krillion 693 / 1,000"],
    ["a time", "Mini solved in 1:05"],
    ["a score label", "Final score: 852"],
  ])("finds %s", (_what, text) => {
    expect(unknownScores(posts(text))).toHaveLength(1);
  });

  test("ignores text with nothing score-like", () => {
    expect(unknownScores(posts("good morning everyone\nsee you later"))).toEqual([]);
  });

  test("redacts names, mentions and phone-like text from labels", () => {
    expect(label("Mel Jones Wordle #12")).toBe("‹redacted› Wordle #N");
    expect(label("Wordle #12 @\u2068~Robin Hale\u2069 3/6")).toBe("Wordle #N ‹redacted›");
    expect(label("Wordle #12 @robin")).toBe("Wordle #N ‹redacted›");
    expect(label("call +44\u00A020\u00A07946\u00A00123 #12")).toBe("call ‹redacted› #N");
  });
});
