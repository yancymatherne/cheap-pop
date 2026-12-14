/**
 * `defineGame` and the shape of a game definition.
 *
 * Each game lives in its own folder and default-exports one definition from its
 * `index.ts`. See the package README for the layout and how to add a game.
 */
import { type Achievement, type GameId, type ResultMeta, type Round } from "@cheap-pop/core";
import { calibrated, type Calibration } from "./points";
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
  /** The number for a share or a published result, or `undefined` when it has none. */
  of(
    result: Pick<Share<Meta>, "solved" | "attempts" | "timeSec" | "hints" | "meta">,
  ): number | undefined;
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
  /** Whether a share is a botch: a fail or a bottom-tier result. Feeds the Puzzler Rating. */
  botch(share: Share<Meta>): boolean;
  /** Badges that only make sense for this game. None yet: the first arrive with CH-083. */
  achievements?: Achievement[];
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
 * What a game declares. Either its own `points` rule and `botch`, or (ADR-003) only its
 * calibration, from which `points` and `botch` follow its `better` and `score`.
 */
export type GameSpec<Meta extends ResultMeta = ResultMeta> = Omit<
  GameDef<Meta>,
  "points" | "botch"
> &
  (
    | { points: PointsRule<Meta>; botch: GameDef<Meta>["botch"] }
    | { points: Calibration; botch?: never }
  );

/**
 * Declares a game. Returns its definition, after checking the puzzle epoch, the points
 * version and any calibration. What gets published (ID, name, link, tags, points version)
 * is checked against the published schema by the registry test, with each game's points
 * and score.
 *
 * @throws If any of those is invalid, naming the game and the problem.
 */
export function defineGame<Meta extends ResultMeta = ResultMeta>(
  spec: GameSpec<Meta>,
): GameDef<Meta> {
  const fail = (problem: string): never => {
    throw new Error(`Invalid game "${spec.id}": ${problem}`);
  };
  const { points, botch, ...rest } = spec;
  if ("average" in points) {
    if (!Number.isFinite(points.average)) fail("points.average must be a number.");
    if (!(points.standardDeviation > 0)) fail("points.standardDeviation must be more than 0.");
  }
  const def: GameDef<Meta> =
    "average" in points
      ? { ...rest, ...calibrated(points, spec.better, spec.score) }
      : { ...rest, points, botch: botch ?? fail("botch is missing.") };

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
