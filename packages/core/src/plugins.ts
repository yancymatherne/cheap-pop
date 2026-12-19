/**
 * Definitions for the things computed from {@link Facts}: metrics, achievements,
 * records and stories.
 *
 * They live here, not in `@cheap-pop/stats`, so a game can contribute its own (a
 * Wordle-in-one badge, say) without `games` depending on `stats`. The registries that
 * collect definitions, and the helpers they share, come with the stats engine.
 *
 * @see docs/research/03-scoring-stats-achievements.md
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

/** One player earning an achievement. */
export interface Award {
  player: PlayerId;
  /** The puzzle date it was earned on. Awards replay in date order, so this never changes. */
  earnedOn: IsoDate;
  /** The level reached, for tiered achievements. */
  tier?: number;
  /** A short generated note such as "12-day streak". Never chat text. */
  detail?: string;
}

/** A badge. */
export interface Achievement {
  id: string;
  name: string;
  /** An emoji shown with the badge. */
  icon: string;
  /** `once` is earned a single time, `perPeriod` once per period, `tiered` at rising levels. */
  kind: "once" | "perPeriod" | "tiered";
  /**
   * The awards earned in `facts`. Each is dated by the data up to that date only: run on
   * the facts up to any earlier day, it must give the same awards with the same days. So
   * walk the results in date order and award at the day a rule is first met; never judge
   * by the latest day or by totals over everything. Earlier awards may repeat; the engine
   * keeps the first. Every registered achievement is tested for this (ADR-007).
   */
  evaluate(facts: Facts): Award[];
}

/** A candidate for a record. */
export interface Entry {
  player: PlayerId;
  value: number;
  /** The puzzle date it was set on. */
  date: IsoDate;
  game?: GameId;
  /** A short generated note. Never chat text. */
  detail?: string;
}

/** A hall-of-fame record: the best entry ever, by `better`. */
export interface RecordDef {
  id: string;
  label: string;
  better: "higher" | "lower";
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
 * Declares an achievement. Returns it unchanged, after checking its ID.
 *
 * @throws If the ID is not valid (see {@link isValidId}).
 */
export function defineAchievement(def: Achievement): Achievement {
  return checked("achievement", def);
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
