/**
 * Puzzle identity: turning what a share says about its puzzle into a stable key and
 * the puzzle's date.
 *
 * Results are keyed by the puzzle's day, not by when they were posted, so a result
 * posted late at night or the next morning still lands on the right day.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { Temporal, dayOf, type IsoDate } from "@cheap-pop/core";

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

/**
 * A dated share with no year is matched to the nearest year. Anything that would land
 * further than this from the day it was posted is treated as unreadable, not guessed.
 */
const MAX_DAYS_FROM_POST = 180;

/** The date, or `null` when the parts are not a real calendar date. */
function plainDate(year: number, month: number, day: number): Temporal.PlainDate | null {
  // Temporal truncates fractions (a day of 7.5 becomes 7) instead of rejecting them.
  if (![year, month, day].every(Number.isInteger)) return null;
  try {
    return Temporal.PlainDate.from({ year, month, day }, { overflow: "reject" });
  } catch {
    return null;
  }
}

/** Whether `value` is a real calendar date written as `YYYY-MM-DD`, and nothing more. */
export function isIsoDate(value: string): boolean {
  try {
    return Temporal.PlainDate.from(value).toString() === value;
  } catch {
    return false;
  }
}

/**
 * Picks the year for a date that was shared without one, such as "Dec 31st".
 *
 * It chooses the year that puts the date closest to when the message was posted. That
 * handles both sides of New Year: a December 31 puzzle posted on January 1 belongs to
 * the year before, and a January 1 puzzle posted while it is still December 31
 * somewhere belongs to the year after.
 *
 * @param postedAt - When the message was posted. Only its day in the leaderboard's zone matters.
 * @returns The year, or `null` when no nearby year makes it a real date within about
 *   six months of the post (February 30, or February 29 far from a leap year).
 */
export function inferYear(month: number, day: number, postedAt: Temporal.Instant): number | null {
  const posted = Temporal.PlainDate.from(dayOf(postedAt));
  let best: { year: number; distance: number } | null = null;

  for (const year of [posted.year - 1, posted.year, posted.year + 1]) {
    const candidate = plainDate(year, month, day);
    if (!candidate) continue;
    const distance = Math.abs(candidate.until(posted).days);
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
  postedAt: Temporal.Instant,
): ResolvedPuzzle | null {
  if (identity.kind === "numbered") {
    if (!("number" in ref) || !Number.isInteger(ref.number)) return null;
    const epochNumber = identity.epochNumber ?? 0;
    if (!isIsoDate(identity.epoch) || ref.number < epochNumber) return null;
    // A misread number can put the date past what Temporal can hold, or past year 9999,
    // which `YYYY-MM-DD` cannot write.
    let date: Temporal.PlainDate;
    try {
      date = Temporal.PlainDate.from(identity.epoch).add({ days: ref.number - epochNumber });
    } catch {
      return null;
    }
    return date.year <= 9999 ? { puzzle: String(ref.number), date: date.toString() } : null;
  }

  if ("posted" in ref) {
    const day = dayOf(postedAt);
    return { puzzle: day, date: day };
  }
  if (!("month" in ref)) return null;
  const year = ref.year ?? inferYear(ref.month, ref.day, postedAt);
  if (year === null) return null;
  const iso = plainDate(year, ref.month, ref.day)?.toString();
  return iso ? { puzzle: iso, date: iso } : null;
}
