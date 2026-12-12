/**
 * Puzzle identity: turning what a share says about its puzzle into a stable key and
 * the puzzle's date.
 *
 * Results are keyed by the puzzle's day, not by when they were posted, so a result
 * posted late at night or the next morning still lands on the right day.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { LEADERBOARD_TIME_ZONE, type IsoDate } from "@cheap-pop/core";

/**
 * How a game identifies its puzzles.
 *
 * - `numbered`: shares carry a puzzle number that goes up by one each day (Wordle,
 *   Connections). `epoch` is the date of puzzle number `epochNumber`, which defaults
 *   to 0. Any known pairing works: for a game whose puzzle #1 ran on 2023-06-12, use
 *   `{ epoch: "2023-06-12", epochNumber: 1 }`.
 * - `dated`: shares carry the puzzle's date, often without a year ("Dec 7th").
 */
export type PuzzleIdentity =
  { kind: "numbered"; epoch: IsoDate; epochNumber?: number } | { kind: "dated" };

/**
 * What a parser read from a share: a puzzle number, a date that may lack its year, or, for
 * a dated game's share that names no date, `posted`: the day the message was sent, in the
 * leaderboard's zone. A share is nearly always posted the day it was played, so this is
 * the fallback when a player trims the date off.
 */
export type PuzzleRef =
  { number: number } | { month: number; day: number; year?: number } | { posted: true };

/** A resolved puzzle: its key within the game and the day it belongs to. */
export interface ResolvedPuzzle {
  /** The puzzle number as text for numbered games, the date for dated ones. */
  puzzle: string;
  date: IsoDate;
}

const DAY_MS = 86_400_000;

/** A moment's date in the leaderboard's zone, as `YYYY-MM-DD` (the en-CA date order). */
const POSTED_DAY = new Intl.DateTimeFormat("en-CA", {
  timeZone: LEADERBOARD_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * A dated share with no year is matched to the nearest year. Anything that would land
 * further than this from the day it was posted is treated as unreadable, not guessed.
 */
const MAX_DAYS_FROM_POST = 180;

/** Builds a UTC date, or `null` when the parts are not a real calendar date. */
function utcDate(year: number, month: number, day: number): Date | null {
  if (![year, month, day].every(Number.isInteger)) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  const real =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real ? date : null;
}

/** The date as `YYYY-MM-DD`, or `null` when it has no four-digit year or is not a date. */
function toIsoDate(date: Date): IsoDate | null {
  const year = date.getUTCFullYear();
  return year >= 0 && year <= 9999 ? date.toISOString().slice(0, 10) : null;
}

function parseIsoDate(value: IsoDate): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  return utcDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

/** Whether `value` is a real calendar date written as `YYYY-MM-DD`. */
export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

/**
 * Picks the year for a date that was shared without one, such as "Dec 31st".
 *
 * It chooses the year that puts the date closest to when the message was posted. That
 * handles both sides of New Year: a December 31 puzzle posted on January 1 belongs to
 * the year before, and a January 1 puzzle posted while it is still December 31
 * somewhere belongs to the year after.
 *
 * @param postedAt - When the message was posted. Only its date matters.
 * @returns The year, or `null` when no nearby year makes it a real date within about
 *   six months of the post (February 30, or February 29 far from a leap year).
 */
export function inferYear(month: number, day: number, postedAt: Date): number | null {
  const postedYear = postedAt.getUTCFullYear();
  let best: { year: number; distance: number } | null = null;

  for (const year of [postedYear - 1, postedYear, postedYear + 1]) {
    const candidate = utcDate(year, month, day);
    if (!candidate) continue;
    const distance = Math.abs(candidate.getTime() - postedAt.getTime()) / DAY_MS;
    if (!best || distance < best.distance) best = { year, distance };
  }

  return best && best.distance <= MAX_DAYS_FROM_POST ? best.year : null;
}

/**
 * Resolves what a share says about its puzzle into a key and a date.
 *
 * @param identity - How the game identifies puzzles.
 * @param ref - What the parser read from the share.
 * @param postedAt - When the message was posted: infers a missing year, and is the day of a
 *   `posted` reference.
 * @returns The puzzle, or `null` when the reference cannot be a real puzzle: the wrong
 *   kind for the game, a number before the game's first or so far past it that its date
 *   cannot be written, or a date that does not exist.
 */
export function resolvePuzzle(
  identity: PuzzleIdentity,
  ref: PuzzleRef,
  postedAt: Date,
): ResolvedPuzzle | null {
  if (identity.kind === "numbered") {
    if (!("number" in ref) || !Number.isInteger(ref.number)) return null;
    const epochNumber = identity.epochNumber ?? 0;
    const epoch = parseIsoDate(identity.epoch);
    if (!epoch || ref.number < epochNumber) return null;
    // A misread number can put the date past year 9999, or past what Date can hold.
    const date = toIsoDate(new Date(epoch.getTime() + (ref.number - epochNumber) * DAY_MS));
    return date ? { puzzle: String(ref.number), date } : null;
  }

  if ("posted" in ref) {
    const day = POSTED_DAY.format(postedAt);
    return isIsoDate(day) ? { puzzle: day, date: day } : null;
  }
  if (!("month" in ref)) return null;
  const year = ref.year ?? inferYear(ref.month, ref.day, postedAt);
  if (year === null) return null;
  const date = utcDate(year, ref.month, ref.day);
  const iso = date && toIsoDate(date);
  return iso ? { puzzle: iso, date: iso } : null;
}
