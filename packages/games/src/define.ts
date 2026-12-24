/**
 * `defineGame` and the shape of a game definition.
 *
 * Each game lives in its own folder and default-exports one definition from its
 * `index.ts`. See the package README for the layout and how to add a game.
 */
import {
  type Badge,
  type GameId,
  type RecordDef,
  type ResultMeta,
  type Round,
} from "@cheap-pop/core";
import { isIsoDate, type PuzzleIdentity, type PuzzleRef } from "./puzzle";

/**
 * One share found in a message: where it is and what it says.
 *
 * It holds what the share text itself states. The player, the puzzle's resolved date
 * and the points are added later, by the code that knows who posted it and when.
 *
 * @typeParam Meta - The game's own extras.
 */
export interface Share<Meta extends ResultMeta = ResultMeta> {
  /** Index of the share's first character in the message text. */
  start: number;
  /** Index just past the share's last character. Commentary after it is not included. */
  end: number;
  /** The puzzle number or date as written in the share. */
  puzzle: PuzzleRef;
  /** The score as the game shows it, for display: `"4/6"`, `"693 / 1,000"`. */
  raw: string;
  solved: boolean;
  /** Whether this is the game's best possible result, by the game's own rule. */
  perfect: boolean;
  attempts?: number;
  timeSec?: number;
  hints?: number;
  rounds?: Round[];
  meta?: Meta;
}

/** How a game turns a share into 0 to 100 points. */
export interface PointsRule<Meta extends ResultMeta = ResultMeta> {
  /**
   * Version of this rule. Raise it when the mapping changes, so recomputed history is
   * traceable. Published as the game's `pointsVersion` in the manifest.
   */
  version: number;
  /** The points for a share, from 0 to 100. */
  of(share: Share<Meta>): number;
}

/**
 * The game's own score: the number its players talk about, on the game's own scale.
 * GeoSports' 0 to 1,000, a Wordle's guesses, Connections' mistakes. A game's page ranks
 * and averages on this; points (0 to 100) are only for comparing across games.
 */
export interface ScoreRule<Meta extends ResultMeta = ResultMeta> {
  /** What the number counts, as it reads after "average": `"score"`, `"guesses"`. */
  label: string;
  /** The best possible value, when the scale has one: 1,000 for GeoSports. */
  max?: number;
  /** Set when `of` gives a failed game no number, so a page's average leaves fails out. */
  failsLeftOut?: true;
  /** The number for a share or a published result, or `undefined` when it has none. */
  of(
    result: Pick<Share<Meta>, "solved" | "attempts" | "timeSec" | "hints" | "meta">,
  ): number | undefined;
}

/**
 * How a game's page charts results round by round (`Result.rounds`): one number out of 100 per
 * round, averaged over each round position.
 */
export interface RoundsView {
  /** What one round is called, as in "Round 3": `"Round"`, `"Question"`, `"Prompt"`. */
  name: string;
  /** What the averages are, as the chart's caption: "Average score out of 100". */
  measure: string;
  /**
   * Each position's own name, for a game whose rounds always mean the same thing, such as
   * Closest To The Pin's `["NFL", "NBA", "MLB"]`. Without it, rounds are numbered.
   */
  labels?: readonly string[];
  /** One round's number, 0 to 100. Undefined leaves the round out. */
  of: (round: Round) => number | undefined;
}

/**
 * Everything about one game: what it is, how to read its shares and how to score them.
 *
 * @typeParam Meta - The game's own extras, carried on each share and result.
 */
export interface GameDef<Meta extends ResultMeta = ResultMeta> {
  /** Permanent slug, the same as the game's folder name. */
  id: GameId;
  name: string;
  /** An emoji for the game, unlike any badge's, shown on its Perfect badge. */
  icon: string;
  /** Where to play it. Must be `https`. */
  url: string;
  /** Traits used to group games, such as `timed`, `guesses` or `hints`. */
  tags: string[];
  puzzle: PuzzleIdentity;
  /** Whether a higher or a lower score is the better one. The game's page ranks by it. */
  better: "higher" | "lower";
  /**
   * Finds every share of this game in a message.
   *
   * It scans the whole text, because one message can hold several shares mixed with
   * chat. It matches only on the game's strong anchors (a header line, a domain) and
   * ends each share where the share format ends. Text that merely looks like a score
   * must never produce a share.
   *
   * @param text - The message text, already normalized.
   */
  parse(text: string): Share<Meta>[];
  points: PointsRule<Meta>;
  /** The game's own score, which its page ranks on, in the direction of `better`. */
  score: ScoreRule<Meta>;
  /**
   * The most attempts a solve can take, for games that count attempts: a solve with this many
   * came on the last try (Kick Out). Games without a limit leave it out.
   */
  lastTry?: number;
  /**
   * Set when the game can't be failed: every share counts as solved, so a solve rate says
   * nothing, and its page leaves it out.
   */
  cannotFail?: true;
  /** How its page breaks results down by round. Games without rounds leave it out. */
  rounds?: RoundsView;
  /** Badges that only make sense for this game, defined in its folder. */
  badges?: Badge[];
  /** Records that only make sense for this game. None yet. */
  records?: RecordDef[];
}

/**
 * Builds game definitions for a family: games on one engine that share a format.
 * A family lives in `_families/<family>.ts` and each game calls it with its own details.
 *
 * @typeParam Config - What differs between the family's games.
 */
export type GameFamily<Config, Meta extends ResultMeta = ResultMeta> = (
  config: Config,
) => GameDef<Meta>;

/**
 * Declares a game. Returns the definition unchanged, after checking the puzzle epoch and
 * the points version. What gets published (ID, name, link, tags, points version)
 * is checked against the published schema by the registry test, with each game's points
 * and score.
 *
 * @throws If any of those is invalid, naming the game and the problem.
 */
export function defineGame<Meta extends ResultMeta = ResultMeta>(
  def: GameDef<Meta>,
): GameDef<Meta> {
  const fail = (problem: string): never => {
    throw new Error(`Invalid game "${def.id}": ${problem}`);
  };

  if (def.puzzle.kind === "numbered") {
    if (!isIsoDate(def.puzzle.epoch))
      fail(`the epoch must be a date as YYYY-MM-DD, got "${def.puzzle.epoch}".`);
    if (def.puzzle.epochNumber !== undefined && !Number.isInteger(def.puzzle.epochNumber)) {
      fail("epochNumber must be a whole number.");
    }
  }
  if (!Number.isInteger(def.points.version) || def.points.version < 1)
    fail("points.version must be a whole number, 1 or more.");

  return def;
}
