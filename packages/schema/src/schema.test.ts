import type { ChatDay, Game, Player, Result } from "@cheap-pop/core";
import { describe, expect, expectTypeOf, test } from "vitest";
import type { z } from "zod";
import {
  SCHEMA_VERSION,
  chatDaySchema,
  chatStatsFileSchema,
  gameSchema,
  manifestSchema,
  playerSchema,
  resultSchema,
  gameResultsFileSchema,
  parseDataFileName,
  schemaForFile,
} from "./index";

// Sample data only: invented players, as in the design mockups.
const dave = {
  id: "p_7kq2xw",
  name: "Dave",
  slugs: ["dave", "big-dave"],
  initials: "D",
  color: "#0072b2",
  city: "Seattle",
  tz: "America/Los_Angeles",
};
const otter = {
  id: "p_m3c9da",
  name: "Sleepy Otter",
  slugs: ["sleepy-otter"],
  initials: "SO",
  // One player by palette name, one by hex as published before #141: both are valid.
  color: "orange",
};

const geosports = {
  id: "geosports",
  name: "GeoSports",
  url: "https://www.geosports.app",
  tags: ["score"],
  pointsVersion: 2,
};

const manifest = {
  kind: "manifest",
  schemaVersion: SCHEMA_VERSION,
  lastUpdated: "2026-12-08T17:00:00Z",
  players: [dave, otter],
  games: [geosports],
  gameResultYears: [2026],
  chatStatsYears: [2026],
};

const geoResult = {
  date: "2026-12-07",
  game: "geosports",
  puzzle: "2026-12-07",
  player: "p_7kq2xw",
  raw: "693 / 1,000",
  points: 69.3,
  solved: true,
  perfect: false,
  rounds: [{ tier: "🟢" }, { tier: "🟡" }, { tier: "🟢" }, { tier: "🔴" }, { tier: "🟡" }],
};

const connectionsResult = {
  date: "2026-12-07",
  game: "connections",
  puzzle: "1275",
  player: "p_m3c9da",
  raw: "1 mistake",
  points: 80,
  solved: true,
  perfect: false,
  attempts: 5,
  meta: { groupOrder: ["🟪", "🟨", "🟦", "🟩"], purpleFirst: true },
};

const resultsFile = {
  kind: "game-results",
  year: 2026,
  schemaVersion: SCHEMA_VERSION,
  results: [geoResult, connectionsResult],
};

const chatDay = { date: "2026-12-07", player: "p_7kq2xw", messages: 12, media: 2 };
const chatStatsFile = {
  kind: "chat-stats",
  year: 2026,
  schemaVersion: SCHEMA_VERSION,
  days: [chatDay],
};

const withMeta = (meta: unknown) => resultSchema.safeParse({ ...geoResult, meta });
const result = (change: object) => resultSchema.safeParse({ ...geoResult, ...change });
const withPlayer = (change: object) =>
  manifestSchema.safeParse({ ...manifest, players: [{ ...dave, ...change }, otter] });

describe("valid files", () => {
  test("manifest", () => {
    expect(manifestSchema.parse(manifest)).toEqual(manifest);
  });

  test("a game without a points version fails", () => {
    const { pointsVersion: _, ...game } = geosports;
    expect(manifestSchema.safeParse({ ...manifest, games: [game] }).success).toBe(false);
  });

  test("results", () => {
    expect(gameResultsFileSchema.parse(resultsFile)).toEqual(resultsFile);
  });

  test("chat stats", () => {
    expect(chatStatsFileSchema.parse(chatStatsFile)).toEqual(chatStatsFile);
  });

  test("empty files", () => {
    expect(gameResultsFileSchema.safeParse({ ...resultsFile, results: [] }).success).toBe(true);
    expect(chatStatsFileSchema.safeParse({ ...chatStatsFile, days: [] }).success).toBe(true);
    expect(
      manifestSchema.safeParse({
        ...manifest,
        players: [],
        games: [],
        gameResultYears: [],
        chatStatsYears: [],
      }).success,
    ).toBe(true);
  });
});

describe("the schemas match the core types", () => {
  test("in both directions", () => {
    expectTypeOf<z.infer<typeof resultSchema>>().toEqualTypeOf<Result>();
    expectTypeOf<z.infer<typeof chatDaySchema>>().toEqualTypeOf<ChatDay>();
    expectTypeOf<z.infer<typeof playerSchema>>().toEqualTypeOf<Player>();
    expectTypeOf<z.infer<typeof gameSchema>>().toEqualTypeOf<Game>();
  });
});

describe("the publish whitelist: unknown fields are rejected", () => {
  const leak = { phone: "anything" };

  test.each([
    ["manifest", manifestSchema, { ...manifest, ...leak }],
    ["player", manifestSchema, { ...manifest, players: [{ ...dave, ...leak }] }],
    [
      "player (real name)",
      manifestSchema,
      { ...manifest, players: [{ ...dave, realName: "David" }] },
    ],
    ["game", manifestSchema, { ...manifest, games: [{ ...geosports, ...leak }] }],
    ["results file", gameResultsFileSchema, { ...resultsFile, ...leak }],
    [
      "result",
      gameResultsFileSchema,
      { ...resultsFile, results: [{ ...geoResult, text: "nice one Dave" }] },
    ],
    [
      "round",
      gameResultsFileSchema,
      { ...resultsFile, results: [{ ...geoResult, rounds: [{ tier: "🟢", note: "x" }] }] },
    ],
    ["chat stats file", chatStatsFileSchema, { ...chatStatsFile, ...leak }],
    ["chat day", chatStatsFileSchema, { ...chatStatsFile, days: [{ ...chatDay, text: "hello" }] }],
  ])("an extra field on the %s fails", (_where, schema, data) => {
    const parsed = schema.safeParse(data);

    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues.map((issue) => issue.code)).toContain("unrecognized_keys");
  });
});

describe("meta cannot carry free text", () => {
  test("flat primitives and short lists pass", () => {
    expect(withMeta({ queenBee: true, hardMode: false, rank: 3, order: ["a", "b"] }).success).toBe(
      true,
    );
  });

  test.each([
    ["a long string", { note: "x".repeat(41) }],
    ["a nested object", { extra: { text: "hello" } }],
    ["a nested list", { rows: [["a"], ["b"]] }],
    ["a long list", { items: Array.from({ length: 21 }, () => 1) }],
    ["a key that is not camelCase", { "Some Key": 1 }],
  ])("%s fails", (_what, meta) => {
    expect(withMeta(meta).success).toBe(false);
  });
});

describe("schemaVersion", () => {
  test.each([
    ["manifest", manifestSchema, manifest],
    ["results", gameResultsFileSchema, resultsFile],
    ["chat stats", chatStatsFileSchema, chatStatsFile],
  ])("%s rejects another version and a missing one", (_name, schema, data) => {
    expect(schema.safeParse({ ...data, schemaVersion: SCHEMA_VERSION + 1 }).success).toBe(false);

    const { schemaVersion: _omitted, ...withoutVersion } = data;
    expect(schema.safeParse(withoutVersion).success).toBe(false);
  });
});

describe("result fields", () => {
  test.each([
    ["points above 100", { points: 101 }],
    ["negative points", { points: -1 }],
    ["a date that is not a date", { date: "2026-13-40" }],
    ["a date with a time", { date: "2026-12-07T09:14:00Z" }],
    ["a player that is not an ID", { player: "Dave" }],
    ["a game that is not a slug", { game: "Geo Sports" }],
    ["a puzzle key with text", { puzzle: "Dec 7th" }],
    ["a long raw score", { raw: "x".repeat(41) }],
    ["a fractional attempt count", { attempts: 2.5 }],
    ["negative time", { timeSec: -1 }],
    // When a result was posted is never published.
    ["the hour it was posted", { postedLocalHour: 7 }],
    ["a long tier", { rounds: [{ tier: "x".repeat(17) }] }],
    ["a missing required field", { solved: undefined }],
    ["a puzzle date that is not the result's date", { puzzle: "2026-12-06" }],
  ])("%s fails", (_what, change) => {
    expect(result(change).success).toBe(false);
  });

  test("a numbered puzzle can differ from the date", () => {
    expect(result({ puzzle: "1650" }).success).toBe(true);
  });

  test("optional fields can be left out", () => {
    const { rounds: _rounds, ...minimal } = geoResult;

    expect(resultSchema.safeParse(minimal).success).toBe(true);
  });

  test("a second result for the same player and puzzle fails", () => {
    const parsed = gameResultsFileSchema.safeParse({
      ...resultsFile,
      results: [geoResult, { ...geoResult, points: 90 }],
    });

    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0]?.message).toContain(
      "Duplicate result for p_7kq2xw on geosports",
    );
  });

  test("the same puzzle for two players passes", () => {
    const results = [geoResult, { ...geoResult, player: "p_m3c9da" }];

    expect(gameResultsFileSchema.safeParse({ ...resultsFile, results }).success).toBe(true);
  });
});

describe("manifest fields", () => {
  test.each([
    ["a color that is neither a palette name nor hex", { color: "teal" }],
    ["no slugs", { slugs: [] }],
    ["a slug with capitals", { slugs: ["Dave"] }],
    ["a time zone that does not exist", { tz: "Mars/Olympus" }],
    ["a time zone given as an offset", { tz: "+08:00" }],
    ["a time zone abbreviation", { tz: "EST" }],
    ["long initials", { initials: "DAVE" }],
    ["an avatar that is a URL", { avatar: "https://example.com/dave.png" }],
    ["a slug another player has", { slugs: ["sleepy-otter"] }],
    ["merged into a player that is not in the file", { mergedInto: "p_zzzzzz" }],
    ["merged into itself", { mergedInto: "p_7kq2xw" }],
  ])("a player with %s fails", (_what, change) => {
    expect(withPlayer(change).success).toBe(false);
  });

  test("a player merged into another player passes", () => {
    expect(withPlayer({ mergedInto: "p_m3c9da" }).success).toBe(true);
  });

  test("a player in UTC passes", () => {
    expect(withPlayer({ tz: "UTC" }).success).toBe(true);
  });

  test("a merge into a player who is merged themselves fails", () => {
    const third = { ...otter, id: "p_q8n4tb", slugs: ["third"], mergedInto: "p_m3c9da" };
    const parsed = manifestSchema.safeParse({
      ...manifest,
      players: [{ ...dave, mergedInto: "p_q8n4tb" }, otter, third],
    });

    expect(parsed.error?.issues.map((issue) => issue.message)).toEqual([
      "mergedInto must name a player who is not merged: p_q8n4tb is merged into p_m3c9da",
    ]);
  });

  test("two players with the same ID fail", () => {
    const parsed = manifestSchema.safeParse({
      ...manifest,
      players: [dave, { ...otter, id: dave.id }],
    });

    expect(parsed.error?.issues.map((issue) => issue.message)).toContain(
      "Duplicate player ID: p_7kq2xw",
    );
  });

  test.each([
    ["a URL that is not https", { url: "http://www.geosports.app" }],
    ["an ID that is not a slug", { id: "Geo_Sports" }],
    ["a tag with spaces", { tags: ["high score"] }],
  ])("a game with %s fails", (_what, change) => {
    expect(
      manifestSchema.safeParse({ ...manifest, games: [{ ...geosports, ...change }] }).success,
    ).toBe(false);
  });

  test("two games with the same ID fail", () => {
    expect(manifestSchema.safeParse({ ...manifest, games: [geosports, geosports] }).success).toBe(
      false,
    );
  });

  test("lastUpdated must be a UTC timestamp", () => {
    expect(manifestSchema.safeParse({ ...manifest, lastUpdated: "yesterday" }).success).toBe(false);
  });
});

describe("chat stats fields", () => {
  test.each([
    ["a negative count", { messages: -1 }],
    ["a fractional count", { media: 1.5 }],
  ])("%s fails", (_what, change) => {
    expect(chatDaySchema.safeParse({ ...chatDay, ...change }).success).toBe(false);
  });

  test("two entries for the same player and day fail", () => {
    expect(
      chatStatsFileSchema.safeParse({ ...chatStatsFile, days: [chatDay, chatDay] }).success,
    ).toBe(false);
  });
});

describe("file identity", () => {
  test("each file must say what kind it is", () => {
    expect(manifestSchema.safeParse({ ...manifest, kind: "game-results" }).success).toBe(false);
    expect(gameResultsFileSchema.safeParse(chatStatsFile).success).toBe(false);
    expect(chatStatsFileSchema.safeParse({ ...chatStatsFile, kind: undefined }).success).toBe(
      false,
    );
  });

  test("a yearly file holds only its own year", () => {
    const lateResult = { ...geoResult, date: "2027-01-01", puzzle: "2027-01-01" };
    const lateDay = { ...chatDay, date: "2027-01-01" };

    expect(
      gameResultsFileSchema.safeParse({ ...resultsFile, results: [lateResult] }).error?.issues[0]
        ?.message,
    ).toBe("A result dated 2027-01-01 does not belong in the 2026 file");
    expect(chatStatsFileSchema.safeParse({ ...chatStatsFile, days: [lateDay] }).success).toBe(
      false,
    );
  });

  test.each([
    ["manifest.json", { kind: "manifest" }],
    ["game-results-2026.json", { kind: "game-results", year: 2026 }],
    ["chat-stats-2025.json", { kind: "chat-stats", year: 2025 }],
    ["results/2026.json", null],
    ["chat-stats.json", null],
    ["game-results-26.json", null],
  ])("parseDataFileName(%s)", (name, expected) => {
    expect(parseDataFileName(name)).toEqual(expected);
  });

  test("schemaForFile checks the contents against the name", () => {
    expect(schemaForFile("manifest.json")?.safeParse(manifest).success).toBe(true);
    expect(schemaForFile("game-results-2026.json")?.safeParse(resultsFile).success).toBe(true);
    expect(schemaForFile("chat-stats-2026.json")?.safeParse(chatStatsFile).success).toBe(true);

    expect(
      schemaForFile("game-results-2025.json")?.safeParse({ ...resultsFile, results: [] }).success,
    ).toBe(false);
    expect(schemaForFile("chat-stats-2026.json")?.safeParse(resultsFile).success).toBe(false);
    expect(schemaForFile("game-results-2026.json")?.safeParse(manifest).success).toBe(false);
    expect(schemaForFile("notes.json")).toBeNull();
  });
});
