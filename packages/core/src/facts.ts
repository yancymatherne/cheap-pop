/**
 * The normalized facts everything else is computed from.
 *
 * These are also the shapes published in `data/`: the site computes its stats in the
 * browser from exactly these records. `@cheap-pop/schema` holds the matching zod
 * schemas, and a type test there fails if the two drift apart.
 *
 * @see docs/research/03-scoring-stats-achievements.md
 * @see docs/research/02-data-pipeline-and-privacy.md
 */

/**
 * A player's permanent random ID, for example `p_7kq2xw`.
 * Never derived from a name or phone number, and never changes.
 */
export type PlayerId = string;

/**
 * A game's permanent slug, for example `wordle` or `nyt-mini`.
 * It is the game's folder name and does not change when the display name does.
 */
export type GameId = string;

/** A calendar date as `YYYY-MM-DD`, with no time or zone. */
export type IsoDate = string;

/**
 * The zone that defines a leaderboard day: midnight to midnight here.
 *
 * Results go on their puzzle's own date, whatever its reset time. Anything that only
 * has a moment, such as a chat message, goes on the date it was sent in this zone. One
 * fixed zone keeps the days the same for everyone and for every run of ingest. Pacific
 * midnight is late evening or early morning for the rest of North America, so a late
 * message still counts for the day it belongs to.
 */
export const LEADERBOARD_TIME_ZONE = "America/Los_Angeles";

/**
 * One step of a result, for games that report more than a single score.
 *
 * It covers numeric round scores (`value`, `max`), tier emojis (`tier`),
 * correct/wrong answers and grid rows. A game fills in only the fields it has.
 */
export interface Round {
  /** Numeric score for this round. */
  value?: number;
  /** The most this round could have scored. */
  max?: number;
  /** The round's tier exactly as the game shows it, usually one emoji such as `🟢`. */
  tier?: string;
}

/** A value allowed inside {@link ResultMeta}: a primitive or a flat list of primitives. */
export type MetaValue = string | number | boolean | (string | number | boolean)[];

/**
 * Game-specific extras on a result, such as Connections' `groupOrder`.
 *
 * Kept flat and small on purpose. It is the one open-ended part of the published data,
 * so it must not be able to carry free text.
 */
export type ResultMeta = Record<string, MetaValue>;

/**
 * One player's result for one puzzle.
 *
 * There is at most one per player per puzzle. Parsers map every game onto the shared
 * fields (`solved`, `perfect`, `attempts`, ...), so generic stats work across games.
 *
 * @typeParam Meta - The game's own `meta` shape, when a caller knows which game it has.
 */
export interface Result<Meta extends ResultMeta = ResultMeta> {
  /** The puzzle's day, not the day it was posted. */
  date: IsoDate;
  game: GameId;
  /**
   * Identifies the puzzle within its game: the puzzle number as text (`"1275"`) for
   * numbered games, or the puzzle date (`"2026-12-07"`) for dated ones.
   */
  puzzle: string;
  player: PlayerId;
  /** The score as the game shows it, for display: `"4/6"`, `"693 / 1,000"`, `"0:48"`. */
  raw: string;
  /** The result on the common 0 to 100 scale, from the game's points mapping. */
  points: number;
  /** Whether the puzzle was completed successfully. */
  solved: boolean;
  /** Whether this is the game's best possible result. Each game defines what that means. */
  perfect: boolean;
  /** Guesses or tries used. */
  attempts?: number;
  /** Time taken, in seconds, for games with their own timer. */
  timeSec?: number;
  /** Hints or reveals used. */
  hints?: number;
  /** Per-round detail, in order. */
  rounds?: Round[];
  /** Game-specific extras. */
  meta?: Meta;
  /**
   * The hour (0 to 23) it was posted, in the player's own time zone.
   * For fun stats only; it never affects points. Absent when the player's zone is unknown.
   */
  postedLocalHour?: number;
}

/**
 * How much one player said in the chat on one leaderboard day (see
 * {@link LEADERBOARD_TIME_ZONE}). Counts only; never any text.
 */
export interface ChatDay {
  date: IsoDate;
  player: PlayerId;
  /** Messages that were not puzzle results. */
  messages: number;
  /** Attachments (photos, GIFs and so on). */
  media: number;
}

/** A player as published: a nickname and presentation details, never anything identifying. */
export interface Player {
  id: PlayerId;
  /** Display name. A nickname, or a generated name such as "Sleepy Otter". */
  name: string;
  /** Link-facing keys: the current slug first, then past ones so old links keep working. */
  slugs: string[];
  /** Shown in the avatar when there is no image. */
  initials: string;
  /** The player's color as `#rrggbb`. */
  color: string;
  /** Path to an avatar image, when the player has one. */
  avatar?: string;
  /** City, published only when the player has agreed to it. */
  city?: string;
  /** IANA time zone, for example `America/Los_Angeles`. */
  tz?: string;
  /** Set when this player was merged into another; the ID of the surviving player. */
  mergedInto?: PlayerId;
}

/** A game as published. Scoring rules live in the game's code, not here. */
export interface Game {
  id: GameId;
  name: string;
  /** Where to play it. */
  url: string;
  /** Traits used to group games, such as `timed`, `guesses` or `hints`. */
  tags: string[];
  /** The version of the rule that turned this game's results into points. */
  pointsVersion?: number;
}

/** Who and what the facts refer to. */
export interface Context {
  players: Player[];
  games: Game[];
}

/** Everything a stat, badge, record or story is computed from. */
export interface Facts {
  results: Result[];
  chatDays: ChatDay[];
  context: Context;
}
