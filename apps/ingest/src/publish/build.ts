/**
 * Building the published files: `data/manifest.json`, `data/game-results-<year>.json`
 * and `data/chat-stats-<year>.json`, keyed by player ID.
 *
 * Everything is derived from the store and `aliases.yaml`, in a fixed order, and the
 * timestamp is the newest message's, so the same inputs always give the same bytes.
 * Every file is validated against `@cheap-pop/schema` before it is written.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ChatDay, Player, Result } from "@cheap-pop/core";
import { games as registered, normalizeText, type GameDef } from "@cheap-pop/games";
import {
  SCHEMA_VERSION,
  MANIFEST_FILE,
  chatStatsFileName,
  chatStatsFileSchema,
  gameResultsFileName,
  gameResultsFileSchema,
  manifestSchema,
  parseDataFileName,
  type ChatStatsFile,
  type Manifest,
  type GameResultsFile,
} from "@cheap-pop/schema";
import type { AliasPlayer, Aliases } from "../aliases/aliases";
import { initialsOf } from "../aliases/names";
import type { ParseRun } from "../parse/pipeline";
import type { StoredMessage } from "../store/store";

/** Player colors, from the Okabe–Ito palette, given out in `aliases.yaml` order. */
export const PLAYER_COLORS = ["#0072b2", "#e69f00", "#cc79a7", "#009e73", "#56b4e9", "#d55e00"];

export interface BuildInput {
  messages: readonly StoredMessage[];
  run: ParseRun;
  aliases: Aliases;
  /** Zone for counting chat days of players with no published time zone: the exporter's. */
  timeZone: string;
  games?: readonly GameDef[];
}

export interface DataFiles {
  manifest: Manifest;
  /** One file per puzzle year. */
  gameResults: Map<number, GameResultsFile>;
  /** One file per year of chat. */
  chatStats: Map<number, ChatStatsFile>;
}

/** Thrown when a sender has no player in `aliases.yaml`. Add unknown senders first. */
export class UnknownSenderError extends Error {
  constructor(count: number) {
    super(
      `${count} sender(s) have no player in aliases.yaml. Run Aliases.addUnknownSenders first.`,
    );
    this.name = "UnknownSenderError";
  }
}

/** The zone a player's times are shown in, when they agreed to publish one. */
function publishedZone(player: AliasPlayer | undefined): string | undefined {
  return player?.location?.precision === "city" ? player.location.tz : undefined;
}

function toPlayer(player: AliasPlayer, index: number): Player {
  const zone = publishedZone(player);
  return {
    id: player.id,
    name: player.name,
    slugs: player.slugs,
    initials: player.initials ?? initialsOf(player.name),
    color: PLAYER_COLORS[index % PLAYER_COLORS.length] ?? "#0072b2",
    ...(zone && player.location?.city ? { city: player.location.city } : {}),
    ...(zone ? { tz: zone } : {}),
    ...(player.mergedInto ? { mergedInto: player.mergedInto } : {}),
  };
}

/** A UTC minute (`2026-12-08T14:05Z`) in a zone: the local date and hour. */
function local(tsUtc: string, timeZone: string): { date: string; hour: number } {
  const zoned = Temporal.Instant.from(tsUtc).toZonedDateTimeISO(timeZone);
  return { date: zoned.toPlainDate().toString(), hour: zoned.hour };
}

const yearsOf = (files: Map<number, unknown>) => [...files.keys()].toSorted((a, b) => a - b);

const byKey =
  <T>(key: (item: T) => string) =>
  (a: T, b: T) =>
    key(a).localeCompare(key(b));

/**
 * Builds the published files from a parse run.
 *
 * - One result per player per puzzle: the first one posted.
 * - A message counts as chat when it holds no share, or when text is left over around
 *   its shares (one chat message, however much commentary). Attachments count as media.
 *   Repeats of the same message in the same minute count each time.
 *
 * @throws {UnknownSenderError} If a sender has no player.
 */
export function buildData(input: BuildInput): DataFiles {
  const gameList = input.games ?? registered;
  const players = input.aliases.players();
  const playerById = new Map(players.map((player) => [player.id, player]));
  const unknown = new Set<string>();
  const playerOf = (sender: string): string => {
    const id = input.aliases.resolve(sender);
    if (id === undefined) unknown.add(sender);
    return id ?? "";
  };

  // Results: the first share per player and puzzle, in the run's (posting) order.
  const results = new Map<string, Result>();
  for (const parsed of input.run.shares) {
    const player = playerOf(parsed.sender);
    const key = `${parsed.game}|${parsed.puzzle}|${player}`;
    if (results.has(key)) continue;
    const { share } = parsed;
    const zone = publishedZone(playerById.get(player));
    results.set(key, {
      date: parsed.date,
      game: parsed.game,
      puzzle: parsed.puzzle,
      player,
      raw: share.raw,
      points: Math.round(parsed.points * 100) / 100,
      solved: share.solved,
      perfect: share.perfect,
      ...(share.attempts === undefined ? {} : { attempts: share.attempts }),
      ...(share.timeSec === undefined ? {} : { timeSec: share.timeSec }),
      ...(share.hints === undefined ? {} : { hints: share.hints }),
      ...(share.rounds ? { rounds: share.rounds } : {}),
      ...(share.meta ? { meta: share.meta } : {}),
      ...(zone ? { postedLocalHour: local(parsed.tsUtc, zone).hour } : {}),
    });
  }

  // Chat: what is left of each message once its shares are taken out.
  const sharesByMessage = Map.groupBy(input.run.shares, (parsed) => parsed.messageId);
  const days = new Map<string, ChatDay>();
  for (const message of input.messages) {
    const player = playerOf(message.sender);
    const zone = publishedZone(playerById.get(player)) ?? input.timeZone;
    let chat = message.kind === "text";
    if (message.kind === "text") {
      const text = normalizeText(message.text);
      const spans = (sharesByMessage.get(message.id) ?? []).map((parsed) => parsed.share);
      let rest = "";
      let at = 0;
      for (const span of spans.toSorted((a, b) => a.start - b.start)) {
        rest += text.slice(at, Math.max(at, span.start));
        at = Math.max(at, span.end);
      }
      chat = (rest + text.slice(at)).trim() !== "";
    }
    if (!chat && message.kind !== "media") continue;

    const date = local(message.tsUtc, zone).date;
    const key = `${date}|${player}`;
    const day = days.get(key) ?? { date, player, messages: 0, media: 0 };
    if (message.kind === "media") day.media += message.occurrences;
    else day.messages += message.occurrences;
    days.set(key, day);
  }

  if (unknown.size > 0) throw new UnknownSenderError(unknown.size);

  const sortedResults = [...results.values()].toSorted(
    byKey((r) => `${r.date}|${r.game}|${r.puzzle}|${r.player}`),
  );
  const gameResults = new Map<number, GameResultsFile>();
  for (const result of sortedResults) {
    const year = Number(result.date.slice(0, 4));
    const file = gameResults.get(year) ?? {
      kind: "game-results",
      year,
      schemaVersion: SCHEMA_VERSION,
      results: [],
    };
    file.results.push(result);
    gameResults.set(year, file);
  }
  const chatStats = new Map<number, ChatStatsFile>();
  for (const day of [...days.values()].toSorted(byKey((d) => `${d.date}|${d.player}`))) {
    const year = Number(day.date.slice(0, 4));
    const file = chatStats.get(year) ?? {
      kind: "chat-stats",
      year,
      schemaVersion: SCHEMA_VERSION,
      days: [],
    };
    file.days.push(day);
    chatStats.set(year, file);
  }

  const newest = input.messages.reduce((max, m) => (m.tsUtc > max ? m.tsUtc : max), "");
  const manifest: Manifest = {
    kind: "manifest",
    schemaVersion: SCHEMA_VERSION,
    // The newest message, not the clock, so a re-run with nothing new changes nothing.
    lastUpdated: newest === "" ? "1970-01-01T00:00:00Z" : newest.replace(/Z$/, ":00Z"),
    players: players.map((player, index) => toPlayer(player, index)),
    games: gameList.map((game) => ({
      id: game.id,
      name: game.name,
      url: game.url,
      tags: game.tags,
    })),
    gameResultYears: yearsOf(gameResults),
    chatStatsYears: yearsOf(chatStats),
  };

  return {
    manifest: manifestSchema.parse(manifest),
    gameResults: new Map(
      [...gameResults].map(([year, file]) => [year, gameResultsFileSchema.parse(file)] as const),
    ),
    chatStats: new Map(
      [...chatStats].map(([year, file]) => [year, chatStatsFileSchema.parse(file)] as const),
    ),
  };
}

function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/** Every file `writeData` writes for these files, by name. */
export function dataFileNames(files: DataFiles): string[] {
  return [
    MANIFEST_FILE,
    ...[...files.gameResults.keys()].map((year) => gameResultsFileName(year)),
    ...[...files.chatStats.keys()].map((year) => chatStatsFileName(year)),
  ];
}

/**
 * Writes the files into a flat `data/` folder. A data file that is no longer produced,
 * such as a year with no results left, is removed. Files with other names (such as
 * `.gitkeep`) are left alone.
 */
export function writeData(dir: string, files: DataFiles): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, MANIFEST_FILE), json(files.manifest));
  for (const [year, file] of files.gameResults) {
    writeFileSync(join(dir, gameResultsFileName(year)), json(file));
  }
  for (const [year, file] of files.chatStats) {
    writeFileSync(join(dir, chatStatsFileName(year)), json(file));
  }
  const keep = new Set(dataFileNames(files));
  for (const name of readdirSync(dir)) {
    if (parseDataFileName(name) && !keep.has(name)) rmSync(join(dir, name));
  }
}
