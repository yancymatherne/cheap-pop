import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chatStatsFileSchema, manifestSchema, resultsFileSchema } from "@cheap-pop/schema";
import { describe, expect, test } from "vitest";
import { loadAliases } from "../aliases/aliases";
import { parseMessages } from "../parse/pipeline";
import type { StoredMessage } from "../store/store";
import { PLAYER_COLORS, UnknownSenderError, buildData, writeData } from "./build";

const ALIASES = `# Players for tests. Numbers are from the fictional 555-01xx range.
players:
  p_dave01:
    name: Dave
    slugs: [dave]
    senders: ["Dave Work"]
    location: { city: Seattle, tz: America/Los_Angeles, precision: city }
  p_mel002:
    name: Mel
    slugs: [mel]
    senders: ["+1 (312) 555-0101"]
  p_old003:
    name: Old Mel
    slugs: [old-mel]
    senders: ["+1 (312) 555-0199"]
    mergedInto: p_mel002
`;

function aliases(yaml = ALIASES) {
  const path = join(mkdtempSync(join(tmpdir(), "build-")), "aliases.yaml");
  writeFileSync(path, yaml);
  return loadAliases(path);
}

let nextId = 1;
function msg(
  sender: string,
  tsUtc: string,
  text: string,
  extra: Partial<StoredMessage> = {},
): StoredMessage {
  return { id: nextId++, sender, tsUtc, kind: "text", text, occurrences: 1, ...extra };
}

const MESSAGES: StoredMessage[] = [
  msg(
    "Dave Work",
    "2026-12-08T03:30Z",
    "GeoSports · Dec 7th\n693 / 1,000\n🟢🟡🟢🔴🟡\nwww.geosports.app",
  ),
  msg(
    "+1 (312) 555-0101",
    "2026-12-08T14:00Z",
    "GeoSports · Dec 8th\n719 / 1,000\n🟢🟢🟡🟡🔴\nOff day",
  ),
  // A repeat of the same puzzle later: the first one posted counts.
  msg("+1 (312) 555-0101", "2026-12-08T15:00Z", "GeoSports · Dec 8th\n990 / 1,000"),
  // An old number of Mel's, merged into Mel.
  msg("+1 (312) 555-0199", "2026-12-07T14:00Z", "GeoSports · Dec 7th\n512 / 1,000"),
  msg("Dave Work", "2026-12-08T16:00Z", "nice one", { occurrences: 2 }),
  msg("Dave Work", "2026-12-08T16:01Z", "IMG-0001.jpg (file attached)", { kind: "media" }),
];

function build(messages = MESSAGES, list = aliases()) {
  return buildData({
    messages,
    run: parseMessages(messages),
    aliases: list,
    timeZone: "America/Chicago",
  });
}

describe("buildData", () => {
  test("output validates against the schema", () => {
    const files = build();

    expect(() => manifestSchema.parse(files.manifest)).not.toThrow();
    expect(() => chatStatsFileSchema.parse(files.chatStats)).not.toThrow();
    for (const file of files.results.values()) {
      expect(() => resultsFileSchema.parse(file)).not.toThrow();
    }
  });

  test("keeps one result per player per puzzle, the first posted, under the surviving player", () => {
    const results = build().results.get(2026)?.results ?? [];

    expect(results.map((r) => [r.date, r.player, r.raw])).toEqual([
      ["2026-12-07", "p_dave01", "693 / 1,000"],
      ["2026-12-07", "p_mel002", "512 / 1,000"],
      ["2026-12-08", "p_mel002", "719 / 1,000"],
    ]);
  });

  test("fills result fields, and the local hour only for players who published a zone", () => {
    const [dave, mel] = build().results.get(2026)?.results ?? [];

    expect(dave).toEqual({
      date: "2026-12-07",
      game: "geosports",
      puzzle: "2026-12-07",
      player: "p_dave01",
      raw: "693 / 1,000",
      points: 69.3,
      solved: true,
      perfect: false,
      rounds: [{ tier: "🟢" }, { tier: "🟡" }, { tier: "🟢" }, { tier: "🔴" }, { tier: "🟡" }],
      meta: { score: 693 },
      postedLocalHour: 19,
    });
    expect(mel).not.toHaveProperty("postedLocalHour");
  });

  test("lists every player with initials, a color in file order, and merges", () => {
    const { manifest } = build();

    expect(manifest.players).toEqual([
      {
        id: "p_dave01",
        name: "Dave",
        slugs: ["dave"],
        initials: "D",
        color: PLAYER_COLORS[0],
        city: "Seattle",
        tz: "America/Los_Angeles",
      },
      { id: "p_mel002", name: "Mel", slugs: ["mel"], initials: "M", color: PLAYER_COLORS[1] },
      {
        id: "p_old003",
        name: "Old Mel",
        slugs: ["old-mel"],
        initials: "OM",
        color: PLAYER_COLORS[2],
        mergedInto: "p_mel002",
      },
    ]);
    expect(manifest.games.map((game) => game.id)).toEqual(["geosports"]);
    expect(manifest.resultYears).toEqual([2026]);
    expect(manifest.lastUpdated).toBe("2026-12-08T16:01:00Z");
  });

  test("counts chat: commentary around shares once, plain shares never, repeats and media", () => {
    expect(build().chatStats.days).toEqual([
      // Dave's day is in his own zone (Los Angeles); Mel's in the exporter's (Chicago).
      { date: "2026-12-08", player: "p_dave01", messages: 2, media: 1 },
      { date: "2026-12-08", player: "p_mel002", messages: 1, media: 0 },
    ]);
  });

  test("refuses a sender with no player", () => {
    expect(() => build([msg("Stranger", "2026-12-08T14:00Z", "hi")])).toThrow(UnknownSenderError);
  });
});

function written(dir: string) {
  return Object.fromEntries(
    [
      "manifest.json",
      "chat-stats.json",
      ...readdirSync(join(dir, "results")).map((f) => `results/${f}`),
    ].map((name) => [name, readFileSync(join(dir, name), "utf8")]),
  );
}

describe("writeData", () => {
  test("re-running with no new messages writes identical files", () => {
    const dir = mkdtempSync(join(tmpdir(), "data-"));
    writeData(dir, build());
    const first = written(dir);
    writeData(dir, build(MESSAGES.toReversed(), aliases()));

    expect(written(dir)).toEqual(first);
    expect(Object.keys(first)).toEqual(["manifest.json", "chat-stats.json", "results/2026.json"]);
  });

  test("removes a results file for a year that no longer has results", () => {
    const dir = mkdtempSync(join(tmpdir(), "data-"));
    writeData(
      dir,
      build([
        ...MESSAGES,
        msg("Dave Work", "2026-01-02T12:00Z", "GeoSports · Dec 31st\n800 / 1,000"),
      ]),
    );
    expect(readdirSync(join(dir, "results"))).toEqual(["2025.json", "2026.json"]);

    writeData(dir, build());
    expect(readdirSync(join(dir, "results"))).toEqual(["2026.json"]);
  });
});
