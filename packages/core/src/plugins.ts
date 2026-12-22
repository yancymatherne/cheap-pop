/**
 * Definitions for the things computed from {@link Facts}: metrics, badges,
 * records and stories.
 *
 * They live here, not in `@cheap-pop/stats`, so a game can contribute its own (a
 * Wordle-in-one badge, say) without `games` depending on `stats`. The registries that
 * collect definitions, and the helpers they share, come with the stats engine.
 *
 * @see docs/research/03-scoring-stats-badges.md
 */
import type { Facts, GameId, IsoDate, PlayerId } from "./facts";

/** Which slice of the facts a metric is computed over. An absent field means "all". */
export interface Scope {
  player?: PlayerId;
  game?: GameId;
  /** First puzzle date included. */
  from?: IsoDate;
  /** Last puzzle date included. */
  to?: IsoDate;
}

/** A number per player: the basis of leaderboards, profile stats and many records. */
export interface Metric {
  id: string;
  label: string;
  /** Which direction ranks first. */
  better: "higher" | "lower";
  /** Results needed in the scope to qualify, like minimum attempts for a passer rating. */
  minGames?: number;
  /** The value for the scope, or `null` when there is nothing to compute it from. */
  compute(facts: Facts, scope: Scope): number | null;
}

/** One player earning a badge. */
export interface Award {
  player: PlayerId;
  /** The puzzle date it was earned on. Awards replay in date order, so this never changes. */
  earnedOn: IsoDate;
  /** The tier reached, for a tiered badge. */
  tier?: number;
  /** A short generated note such as "12-day streak". Never chat text. */
  detail?: string;
}

/** A badge. */
export interface Badge {
  id: string;
  name: string;
  /** An emoji shown with the badge. */
  icon: string;
  /**
   * How to earn it, in a sentence, for the badges page: "A result on days in a row, tiers at 7,
   * 30, 100 and 200 days." Built from the badge's own thresholds where it has them, so the two
   * cannot drift apart.
   */
  rule: string;
  /** `once` is earned a single time, `perPeriod` once per period, `tiered` once per tier, at rising thresholds. */
  kind: "once" | "perPeriod" | "tiered";
  /**
   * The awards earned in `facts`. Each is dated by the data up to that date only: run on
   * the facts up to any earlier day, it must give the same awards with the same days. So
   * walk the results in date order and award at the day a rule is first met; never judge
   * by the latest day or by totals over everything. Earlier awards may repeat; the engine
   * keeps the first. Every registered badge is tested for this (ADR-007).
   */
  evaluate(facts: Facts): Award[];
}

/** A candidate for a record. */
export interface Entry {
  player: PlayerId;
  value: number;
  /** The puzzle date it was set on. */
  date: IsoDate;
  /** The game it was set in, for a record within one game; shown by name. */
  game?: GameId;
  /** When it was set, said better than a date: "week of Oct 12". Shown in place of the date. Never chat text. */
  detail?: string;
}

/** A hall-of-fame record: the best entry ever, by `better`. */
export interface RecordDef {
  id: string;
  label: string;
  better: "higher" | "lower";
  /** A value as the site shows it: "63 days", "131.2". Plain digits when absent. */
  format?(value: number): string;
  /**
   * The entries in `facts`, in any order. Each is dated by the data up to that date only:
   * run on the facts up to any earlier day, it must give the same entries up to that day.
   * So a value that grows, like a streak, is an entry for each day it grows, and a value
   * over a span, like a week's rating, is entered once the span is over. Every registered
   * record is tested for this.
   */
  candidates(facts: Facts): Entry[];
}

/**
 * What a year-in-review card shows.
 * Provisional: the final shape is settled with the story engine.
 */
export interface CardData {
  title: string;
  /** The headline figure, already formatted. */
  value?: string;
  detail?: string;
}

/** A year-in-review card that competes for a slot by how interesting it is. */
export interface Story {
  id: string;
  /** Whether the card is about one player or the whole group. */
  audience: "player" | "group";
  /**
   * Builds the card, or returns `null` when there is no story to tell.
   * `interest` ranks it against other stories; higher is rarer.
   */
  build(facts: Facts, year: number, player?: PlayerId): { interest: number; card: CardData } | null;
}

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Whether `id` is a valid definition or game ID: lowercase letters and digits in
 * hyphen-separated words, such as `solve-rate` or `nyt-mini`.
 *
 * IDs are permanent and appear in links and published data, so the format is strict.
 */
export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

function checked<T extends { id: string }>(kind: string, def: T): T {
  if (!isValidId(def.id)) {
    throw new Error(
      `Invalid ${kind} id "${def.id}": use lowercase letters and digits in hyphen-separated words.`,
    );
  }
  return def;
}

/**
 * Declares a metric. Returns it unchanged, after checking its ID.
 *
 * @throws If the ID is not valid (see {@link isValidId}).
 */
export function defineMetric(def: Metric): Metric {
  return checked("metric", def);
}

/**
 * Declares a badge. Returns it unchanged, after checking its ID.
 *
 * @throws If the ID is not valid (see {@link isValidId}).
 */
export function defineBadge(def: Badge): Badge {
  return checked("badge", def);
}

/**
 * Declares a record. Returns it unchanged, after checking its ID.
 *
 * @throws If the ID is not valid (see {@link isValidId}).
 */
export function defineRecord(def: RecordDef): RecordDef {
  return checked("record", def);
}

/**
 * Declares a story. Returns it unchanged, after checking its ID.
 *
 * @throws If the ID is not valid (see {@link isValidId}).
 */
export function defineStory(def: Story): Story {
  return checked("story", def);
}
