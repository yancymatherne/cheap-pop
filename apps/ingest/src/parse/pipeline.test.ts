import { readFileSync } from "node:fs";
import { join } from "node:path";
import { defineGame, games } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import type { StoredMessage } from "../store/store";
import { parseMessages } from "./pipeline";

const fixture = (name: string) => readFileSync(join(import.meta.dirname, "fixtures", name), "utf8");

let nextId = 1;
function message(text: string, overrides: Partial<StoredMessage> = {}): StoredMessage {
  return {
    id: nextId++,
    tsUtc: "2026-12-08T14:00:00Z",
    sender: "Dave",
    kind: "text",
    text,
    occurrences: 1,
    firstImportId: 1,
    lastImportId: 1,
    ...overrides,
  };
}

/** A game that reads a message saying "broken" as one share scoring `points`. */
const brokenGame = (points: () => number, raw = "x") =>
  defineGame({
    id: "broken",
    name: "Broken",
    icon: "🎲",
    url: "https://example.com",
    tags: [],
    puzzle: { kind: "dated" },
    better: "higher",
    score: { label: "score", of: () => 1 },
    points: { version: 1, of: points },
    parse: (text) =>
      text === "broken"
        ? [{ start: 0, end: 6, puzzle: { posted: true }, raw, solved: true, perfect: false }]
        : [],
  });

describe("parseMessages", () => {
  test("a message with several games gives one result per share", () => {
    const run = parseMessages([message(fixture("multi-game.txt"))], games);

    expect(run.shares.map((s) => [s.game, s.date, s.share.raw])).toEqual([
      ["geosports", "2026-12-08", "719 / 1,000"],
      ["geohistory", "2026-12-08", "883 / 1,000"],
      ["geoscreen", "2026-12-08", "940 / 1,000"],
    ]);
    expect(run.messages).toEqual({ text: 1, withShares: 1 });
    expect(run.overlaps).toEqual([]);
  });

  test("commentary before, after, between and directly under shares is never claimed", () => {
    const text = fixture("multi-game.txt").replace(/\r\n/g, "\n").trim();
    const run = parseMessages([message(text)], games);
    const claimed = run.shares.map((s) => text.slice(s.share.start, s.share.end));

    expect(claimed).toEqual([
      "GeoSports · Dec 8th\n719 / 1,000\n🟢🟢🟡🟡🔴\nwww.geosports.app",
      "GeoHistory · Dec 8th\n883 / 1,000\n🟢🟡🟢📜🟡\nwww.geohistory.gg",
      "GeoScreen · Dec 8th\n940 / 1,000\n🎬🟢🟢🟢🟢",
    ]);
    for (const words of ["Morning", "Off day", "Somehow", "Nailed", "beats"]) {
      expect(claimed.join("\n")).not.toContain(words);
    }
  });

  test("chat that looks like a score gives no results", () => {
    const lines = fixture("score-like-chat.txt").trim().split("\n");
    const run = parseMessages(
      [message(lines.join("\n")), ...lines.map((line) => message(line))],
      games,
    );

    expect(run.shares).toEqual([]);
    expect(run.messages.withShares).toBe(0);
  });

  test("the same messages always give the same run, whatever order they arrive in", () => {
    const messages = [
      message(fixture("multi-game.txt"), { tsUtc: "2026-12-08T14:00:00Z" }),
      message("GeoSports · Dec 7th\n693 / 1,000", { tsUtc: "2026-12-07T15:00:00Z", sender: "Mel" }),
      message("GeoSports · Dec 7th\n701 / 1,000", { tsUtc: "2026-12-07T15:00:00Z", sender: "Sam" }),
      message("nice", { tsUtc: "2026-12-07T16:00:00Z" }),
    ];
    const first = parseMessages(messages, games);

    expect(parseMessages(messages.toReversed(), games)).toEqual(first);
    expect(JSON.stringify(parseMessages(messages, games))).toBe(JSON.stringify(first));
    expect(first.shares.map((s) => s.sender)).toEqual(["Mel", "Sam", "Dave", "Dave", "Dave"]);
  });

  test("places a yearless date by when it was posted, across New Year", () => {
    const run = parseMessages([
      message("GeoSports · Dec 31st\n800 / 1,000", { tsUtc: "2027-01-01T08:00:00Z" }),
    ]);

    expect(run.shares[0]).toMatchObject({ puzzle: "2026-12-31", date: "2026-12-31" });
  });

  test("drops and reports a share whose date cannot be placed", () => {
    const run = parseMessages([
      message("GeoSports · Jun 10th\n800 / 1,000", { tsUtc: "2026-12-10T08:00:00Z" }),
    ]);

    expect(run.shares).toEqual([]);
    expect(run.unplaced).toEqual([
      {
        messageId: expect.any(Number),
        game: "geosports",
        share: expect.objectContaining({ raw: "800 / 1,000" }),
        reason: "no such puzzle",
      },
    ]);
  });

  test("drops a puzzle far from its post date, such as a mistyped number", () => {
    // Posted 2026-12-08: Connections #1276 is that day, #1450 would be in 2027.
    const run = parseMessages([
      message("Connections\nPuzzle #1450\n🟨🟨🟨🟨\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪"),
      message("Connections\nPuzzle #1276\n🟨🟨🟨🟨\n🟩🟩🟩🟩\n🟦🟦🟦🟦\n🟪🟪🟪🟪"),
    ]);

    expect(run.shares.map((s) => s.puzzle)).toEqual(["1276"]);
    expect(run.unplaced).toEqual([
      expect.objectContaining({ game: "connections", reason: "far from the post date" }),
    ]);
  });

  test("drops a share whose points fall outside 0–100, instead of failing the publish", () => {
    const run = parseMessages([message("broken")], [brokenGame(() => 101)]);

    expect(run.shares).toEqual([]);
    expect(run.unplaced).toEqual([expect.objectContaining({ reason: "points out of range" })]);
  });

  test("drops a share the published schema refuses, instead of failing the publish", () => {
    const run = parseMessages([message("broken")], [brokenGame(() => 50, "x".repeat(41))]);

    expect(run.shares).toEqual([]);
    expect(run.unplaced).toEqual([expect.objectContaining({ reason: "not publishable" })]);
  });

  test("a game that throws is named in the error, with the message", () => {
    const throwing = brokenGame(() => {
      throw new TypeError("no score");
    });
    const broken = message("broken");

    expect(() => parseMessages([broken], [throwing])).toThrow(
      `Message ${broken.id}: broken failed to read a message`,
    );
  });

  test("flags two games claiming the same text, and keeps both", () => {
    // A deliberately greedy game that claims any "/ 1,000" line.
    const greedy = defineGame({
      id: "greedy",
      name: "Greedy",
      icon: "🎲",
      url: "https://example.com",
      tags: [],
      puzzle: { kind: "dated" },
      better: "higher",
      parse: (text) =>
        [...text.matchAll(/^\d+ \/ 1,000$/gm)].map((match) => ({
          start: match.index,
          end: match.index + match[0].length,
          puzzle: { month: 12, day: 8 },
          raw: match[0],
          solved: true,
          perfect: false,
        })),
      points: { version: 1, of: () => 0 },
      score: { label: "score", of: () => undefined },
    });
    const run = parseMessages([message("GeoSports · Dec 8th\n719 / 1,000")], [...games, greedy]);

    expect(run.overlaps).toEqual([
      { messageId: expect.any(Number), games: ["geosports", "greedy"] },
    ]);
    expect(run.shares).toHaveLength(2);
  });

  test("skips attachments", () => {
    const run = parseMessages([message("IMG-0001.jpg (file attached)", { kind: "media" })]);

    expect(run.messages.text).toBe(0);
  });
});
