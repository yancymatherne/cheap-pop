/**
 * Reading the dates games write in their shares.
 *
 * Shapes seen so far: `Dec 7th`, `September 3rd`, `December 7`, `Dec. 7, 2026` and
 * `Dec 7, 2026`. Months come in full or abbreviated, with or without a period; days
 * with or without an ordinal suffix; the year is often missing. A missing year is
 * left out here and inferred from when the message was posted (see `resolvePuzzle`).
 *
 * @see docs/research/07-game-catalog.md
 */
import { Temporal } from "@cheap-pop/core";

/** A date read from a share. Fits the dated form of `PuzzleRef`. */
export interface ShareDate {
  /** 1 to 12. */
  month: number;
  day: number;
  year?: number;
}

/** A date found inside a longer text, with where it was. */
export interface FoundDate {
  date: ShareDate;
  /** Index of the date's first character. */
  start: number;
  /** Index just past its last character. */
  end: number;
}

const MONTHS = [
  ["january", "jan"],
  ["february", "feb"],
  ["march", "mar"],
  ["april", "apr"],
  ["may"],
  ["june", "jun"],
  ["july", "jul"],
  ["august", "aug"],
  ["september", "sept", "sep"],
  ["october", "oct"],
  ["november", "nov"],
  ["december", "dec"],
] as const;

const MONTH_NUMBER = new Map<string, number>(
  MONTHS.flatMap((names, index) => names.map((name) => [name, index + 1] as const)),
);

/**
 * A regular expression source matching one date in any accepted shape. Three capture
 * groups: month name, day, optional year. For parsers that need a date as part of a
 * larger pattern; pass the groups to {@link toShareDate}.
 */
export const SHARE_DATE_PATTERN = String.raw`\b(${[...MONTH_NUMBER.keys()].join("|")})\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(\d{4})\b)?`;

const ANYWHERE = new RegExp(SHARE_DATE_PATTERN, "i");
const WHOLE = new RegExp(`^\\s*${SHARE_DATE_PATTERN}\\s*$`, "i");

/**
 * Builds a date from the three groups of {@link SHARE_DATE_PATTERN}.
 *
 * @returns `null` when the parts are not a real date, such as "Feb 30" or "Feb 29, 2026".
 */
export function toShareDate(
  monthName: string | undefined,
  dayText: string | undefined,
  yearText?: string,
): ShareDate | null {
  const month = MONTH_NUMBER.get((monthName ?? "").toLowerCase());
  const day = Number(dayText);
  if (month === undefined) return null;
  try {
    // With no year, a month-day is checked against a leap year, so Feb 29 passes.
    if (yearText === undefined) {
      Temporal.PlainMonthDay.from({ month, day }, { overflow: "reject" });
      return { month, day };
    }
    const year = Number(yearText);
    Temporal.PlainDate.from({ year, month, day }, { overflow: "reject" });
    return { month, day, year };
  } catch {
    return null;
  }
}

/**
 * Reads text that is a date and nothing else.
 *
 * @returns `null` if the text is not a date in an accepted shape.
 */
export function parseShareDate(text: string): ShareDate | null {
  const match = WHOLE.exec(text);
  return match ? toShareDate(match[1], match[2], match[3]) : null;
}

/**
 * Finds the first date in a longer text, such as a header line.
 *
 * @returns `null` if there is none.
 */
export function findShareDate(text: string): FoundDate | null {
  const match = ANYWHERE.exec(text);
  if (!match) return null;
  const date = toShareDate(match[1], match[2], match[3]);
  return date ? { date, start: match.index, end: match.index + match[0].length } : null;
}
