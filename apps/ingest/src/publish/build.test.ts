import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { games } from "@cheap-pop/games";
import { schemaForFile } from "@cheap-pop/schema";
import { describe, expect, test } from "vitest";
import { loadAliases } from "../aliases/aliases";
import { parseMessages } from "../parse/pipeline";
import type { StoredMessage } from "../store/store";
import { PLAYER_COLORS, UnknownSenderError, buildData, dataFileNames, writeData } from "./build";

const ALIASES = `# Players for tests. Numbers are from the fictional 555-01xx range.
players:
  p_dave01:
    name: Dave
    slugs: [dave]
    senders: ["Dave Work"]
    location: { city: Seattle, tz: America/Los_Angeles, precision: city }
  p_mel002:
    name: Mel
    # Merged with Old Mel: their sender and slug moved here, after Mel's own.
    slugs: [mel, old-mel]
    senders: ["+1 (312) 555-0101", "+1 (312) 555-0199"]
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
  return {
    id: nextId++,
    sender,
    tsUtc,
    kind: "text",
    text,
    occurrences: 1,
    firstImportId: 1,
    lastImportId: 1,
    ...extra,
  };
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
  // An old number of Mel's, from a player merged into Mel.
  msg("+1 (312) 555-0199", "2026-12-07T14:00Z", "GeoSports · Dec 7th\n512 / 1,000"),
  msg("Dave Work", "2026-12-08T16:00Z", "nice one", { occurrences: 2 }),
  msg("Dave Work", "2026-12-08T16:01Z", "IMG-0001.jpg (file attached)", { kind: "media" }),
];

function build(messages = MESSAGES, list = aliases()) {
  return buildData({
    messages,
    run: parseMessages(messages),
    aliases: list,
  });
}

describe("buildData", () => {
  test("output validates against the schema", () => {
    const files = build();

    const dir = mkdtempSync(join(tmpdir(), "data-"));
    writeData(dir, files);

    expect(dataFileNames(files)).toEqual([
      "manifest.json",
      "game-results-2026.json",
      "chat-stats-2026.json",
    ]);
    for (const name of dataFileNames(files)) {
      const parsed = schemaForFile(name)?.safeParse(
        JSON.parse(readFileSync(join(dir, name), "utf8")),
      );
      expect({ name, valid: parsed?.success }).toEqual({ name, valid: true });
    }
  });

  test("keeps one result per player per puzzle, the first posted, under the surviving player", () => {
    const results = build().gameResults.get(2026)?.results ?? [];

    expect(results.map((r) => [r.date, r.player, r.raw])).toEqual([
      ["2026-12-07", "p_dave01", "693 / 1,000"],
      ["2026-12-07", "p_mel002", "512 / 1,000"],
      ["2026-12-08", "p_mel002", "719 / 1,000"],
    ]);
  });

  test("fills result fields, and never when they were posted", () => {
    const [dave, mel] = build().gameResults.get(2026)?.results ?? [];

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
    });
    expect(mel).not.toHaveProperty("postedLocalHour");
  });

  test("publishes each game's first post in posting order: its player and puzzle date only", () => {
    // Mel's old number posted the first GeoSports share, though it is listed fourth.
    const geosports = build().manifest.games.find((game) => game.id === "geosports");
    expect(geosports?.firstPost).toEqual({ player: "p_mel002", date: "2026-12-07" });
    // A game nobody posted has none.
    expect(
      build().manifest.games.find((game) => game.id === "connections")?.firstPost,
    ).toBeUndefined();
  });

  test("lists every player with initials and a color in file order", () => {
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
      {
        id: "p_mel002",
        name: "Mel",
        slugs: ["mel", "old-mel"],
        initials: "M",
        color: PLAYER_COLORS[1],
      },
    ]);
    // Every registered game, whether or not it has results yet.
    expect(manifest.games.map((game) => game.id)).toEqual(games.map((game) => game.id));
    expect(manifest).toMatchObject({
      kind: "manifest",
      gameResultYears: [2026],
      chatStatsYears: [2026],
    });
    expect(manifest.lastUpdated).toBe("2026-12-08T16:01:00Z");
  });

  test.each([
    ["no precision", "{ city: Seattle, tz: America/Los_Angeles }"],
    ["precision none", "{ city: Seattle, tz: America/Los_Angeles, precision: none }"],
  ])("keeps a location with %s out of the manifest", (_what, location) => {
    const yaml = ALIASES.replace(
      "{ city: Seattle, tz: America/Los_Angeles, precision: city }",
      location,
    );
    const [dave] = build(MESSAGES, aliases(yaml)).manifest.players;

    expect(dave).not.toHaveProperty("city");
    expect(dave).not.toHaveProperty("tz");
  });

  test("counts chat: commentary around shares once, plain shares never, repeats and media", () => {
    expect(build().chatStats.get(2026)?.days).toEqual([
      { date: "2026-12-08", player: "p_dave01", messages: 2, media: 1 },
      { date: "2026-12-08", player: "p_mel002", messages: 1, media: 0 },
    ]);
  });

  test("share text that could not be placed is not chat either", () => {
    // June 10th is six months before the post: dropped as unplaced, but still a share.
    const unplaced = msg("Dave Work", "2026-12-10T16:00Z", "GeoSports · Jun 10th\n800 / 1,000");
    const commented = msg(
      "Dave Work",
      "2026-12-10T16:05Z",
      "GeoSports · Jun 10th\n800 / 1,000\noops",
    );
    const messages = [unplaced, commented];

    expect(parseMessages(messages).unplaced).toHaveLength(2);
    expect(build(messages).chatStats.get(2026)?.days).toEqual([
      { date: "2026-12-10", player: "p_dave01", messages: 1, media: 0 },
    ]);
  });

  test("never writes message text, only the shares' raw scores", () => {
    const dir = mkdtempSync(join(tmpdir(), "build-out-"));
    writeData(dir, build());
    const all = readdirSync(dir)
      .map((name) => readFileSync(join(dir, name), "utf8"))
      .join("\n");

    expect(all).not.toMatch(/nice one|Off day|IMG-0001/);
  });

  test("refuses a sender with no player", () => {
    expect(() => build([msg("Stranger", "2026-12-08T14:00Z", "hi")])).toThrow(UnknownSenderError);
  });
});

function written(dir: string) {
  return Object.fromEntries(
    readdirSync(dir)
      .toSorted()
      .map((name) => [name, readFileSync(join(dir, name), "utf8")]),
  );
}

describe("writeData", () => {
  test("re-running with no new messages writes identical files", () => {
    const dir = mkdtempSync(join(tmpdir(), "data-"));
    writeData(dir, build());
    const first = written(dir);
    writeData(dir, build(MESSAGES.toReversed(), aliases()));

    expect(written(dir)).toEqual(first);
    expect(Object.keys(first)).toEqual([
      "chat-stats-2026.json",
      "game-results-2026.json",
      "manifest.json",
    ]);
  });

  test("removes a yearly file that is no longer produced, and leaves other files alone", () => {
    const dir = mkdtempSync(join(tmpdir(), "data-"));
    writeFileSync(join(dir, ".gitkeep"), "");
    writeData(
      dir,
      build([
        ...MESSAGES,
        msg("Dave Work", "2026-01-02T12:00Z", "GeoSports · Dec 31st\n800 / 1,000"),
      ]),
    );
    expect(readdirSync(dir).toSorted()).toEqual([
      ".gitkeep",
      "chat-stats-2026.json",
      "game-results-2025.json",
      "game-results-2026.json",
      "manifest.json",
    ]);

    writeData(dir, build());
    expect(readdirSync(dir).toSorted()).toEqual([
      ".gitkeep",
      "chat-stats-2026.json",
      "game-results-2026.json",
      "manifest.json",
    ]);
  });

  test("chat days are Pacific dates for everyone, whatever their own zone", () => {
    // 12:30am on Dec 9 in Chicago and 1:30am in New York are still Dec 8 in Los Angeles.
    const late = [
      msg("+1 (312) 555-0101", "2026-12-09T06:30Z", "still up?"),
      msg("Dave Work", "2026-12-09T06:30Z", "yes"),
      msg("Dave Work", "2026-12-09T08:30Z", "ok now bed"),
    ];
    const days = build(late).chatStats.get(2026)?.days;

    expect(days).toEqual([
      { date: "2026-12-08", player: "p_dave01", messages: 1, media: 0 },
      { date: "2026-12-08", player: "p_mel002", messages: 1, media: 0 },
      { date: "2026-12-09", player: "p_dave01", messages: 1, media: 0 },
    ]);
  });

  test("splits chat stats by year", () => {
    const files = build([
      ...MESSAGES,
      msg("Dave Work", "2026-01-01T20:00Z", "happy new year"),
      msg("Dave Work", "2025-12-31T20:00Z", "last one of the year"),
    ]);

    expect([...files.chatStats.keys()]).toEqual([2025, 2026]);
    expect(files.chatStats.get(2025)?.days.map((d) => d.date)).toEqual(["2025-12-31"]);
    expect(files.manifest.chatStatsYears).toEqual([2025, 2026]);
  });
});
