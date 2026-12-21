/**
 * The unknown-score report, "Falls Count Anywhere": text that looks like a game result
 * but that no registered game reads, grouped so popular unparsed games stand out.
 *
 * It is printed locally and never written anywhere: the group labels are the first lines
 * of shares as people posted them.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { compareText, dayOf } from "@cheap-pop/core";
import { games as registered, normalizeText, type GameDef } from "@cheap-pop/games";
import { PATTERN_RULES, nameRule } from "../leak/patterns";
import { findShares } from "./shares";

/** What the report needs from a message. */
export interface ReportMessage {
  tsUtc: string;
  sender: string;
  text: string;
}

/** One kind of unparsed share. */
export interface UnknownGroup {
  /** The first line of the share, with numbers as `N` and private names redacted. */
  label: string;
  /** How many times it was posted. */
  count: number;
  /** How many different senders posted it. */
  senders: number;
  /** The first and last day it was posted, in the leaderboard's zone. */
  first: string;
  last: string;
}

/**
 * The default minimum evidence for a group to be reported: posted this many times, on more
 * than one day. A one-off comment that happens to hold a score ("beat that 9/10") stays out.
 * Both can be lowered for one run, to look for a game someone has only just started.
 */
export const MIN_COUNT = 3;
export const MIN_DAYS = 2;

const GRID = "[🟥🟧🟨🟩🟦🟪🟫⬛⬜🔴🟠🟡🟢🔵🟣🟤⚫⚪✅❌]";

/**
 * Lines that look like part of a result: `#123`, `4/6`, `693 / 1,000`, a time, `Score: 852`,
 * or an emoji grid (three or more squares, circles or ticks, and no letters or digits).
 */
const SCORE_LIKE = [/#\d+/, /\d\s*\/\s*\d/, /\b\d{1,2}:\d{2}\b/, /\bscore\b\D{0,3}\d/i];
const GRID_CELL = new RegExp(GRID, "gu");

function isScoreLike(line: string): boolean {
  const grid = (line.match(GRID_CELL)?.length ?? 0) >= 3 && !/[\p{L}\p{N}]/u.test(line);
  return grid || SCORE_LIKE.some((pattern) => pattern.test(line));
}

/**
 * A date in a header, such as `Dec 7th`, `October 27` or `Dec. 7, 2026`: folded to one
 * label so a dated game is one group, not one per month.
 */
const DATE =
  /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?\b/giu;

/**
 * A share's first line as a group label. Names, mentions and phone-like text are
 * redacted first; then dates become `‹date›`, numbers `N` and grids `▦`.
 */
function labelOf(line: string, redact: RegExp[]): string {
  let label = line.trim();
  for (const pattern of redact) label = label.replace(pattern, "‹redacted›");
  label = label
    .replace(DATE, "‹date›")
    .replace(/\d(?:[\d,.]*\d)?/g, "N")
    .replace(new RegExp(`(?:${GRID}\\uFE0F?\\s*)+`, "gu"), "▦");
  return label.length > 60 ? `${label.slice(0, 59)}…` : label;
}

/**
 * The text no game claimed: the normalized message split at each found share, so text
 * on either side of a parsed share is never read as one.
 */
function leftover(message: string, gameList: readonly GameDef[]): string[] {
  // findShares reports positions in the normalized text, so cut from that.
  const text = normalizeText(message);
  const segments: string[] = [];
  let at = 0;
  for (const { share } of findShares(message, gameList)) {
    segments.push(text.slice(at, share.start));
    at = Math.max(at, share.end);
  }
  return [...segments, text.slice(at)];
}

/**
 * The unparsed shares in one stretch of text, as their first lines. A share can hold
 * blank lines (Tightrope, Revealed), so it is read paragraph by paragraph:
 *
 * - a paragraph with nothing score-like is a header for the share that follows it
 *   (`REVEALED: Dec 7, 2026` above the category and grid);
 * - a paragraph with a score-like line starts a share, labelled by the header above it,
 *   or by its own first line when there is none;
 * - except that a single line with a number in it (not just a date), straight after a share, is that
 *   share's ending (Tightrope's `My Score: 2090`, Revealed's `I solved it in 1️⃣
 *   Reveals & 0️⃣ Hints!`), not a header for the next one.
 *
 * A comment just above a share becomes its label, which the evidence threshold then
 * drops: that undercounts a little but never reports chat as a game.
 */
function shareLabels(segment: string): string[] {
  const labels: string[] = [];
  let header: string | undefined;
  let open = false;
  for (const paragraph of segment.split(/\n\s*\n/)) {
    const lines = paragraph.split("\n").filter((line) => line.trim() !== "");
    const [first] = lines;
    if (!first || (open && lines.length === 1 && /\d/.test(first.replace(DATE, "")))) continue;
    if (lines.some((line) => isScoreLike(line))) {
      labels.push(header ?? first);
      header = undefined;
      open = true;
    } else {
      header ??= first;
      open = false;
    }
  }
  return labels;
}

/**
 * Builds the report: every unparsed share (see {@link shareLabels}), grouped by its
 * first line, with enough evidence (see {@link MIN_COUNT}), most posted
 * first.
 *
 * @param names - Names to redact from labels: the private names and the export's senders.
 * @param minCount - Posts a group needs; {@link MIN_COUNT} unless given.
 * @param minDays - Days a group needs; {@link MIN_DAYS} unless given.
 */
export function unknownScores(
  messages: readonly ReportMessage[],
  options: {
    games?: readonly GameDef[];
    names?: readonly string[];
    minCount?: number;
    minDays?: number;
  } = {},
): UnknownGroup[] {
  const gameList = options.games ?? registered;
  const { minCount = MIN_COUNT, minDays = MIN_DAYS } = options;
  const redact = [
    ...(options.names ?? []).map((name) => nameRule(name).pattern),
    ...PATTERN_RULES.map((rule) => rule.pattern),
    // Normalizing drops the marks that show where a mentioned name ends, so a mention
    // is redacted to the end of the line.
    /@.*$/u,
  ];
  const groups = new Map<string, { count: number; senders: Set<string>; days: string[] }>();

  for (const message of messages) {
    const day = dayOf(message.tsUtc);
    for (const first of leftover(message.text, gameList).flatMap(shareLabels)) {
      const label = labelOf(first, redact);
      const group = groups.get(label) ?? { count: 0, senders: new Set(), days: [] };
      group.count += 1;
      group.senders.add(message.sender);
      group.days.push(day);
      groups.set(label, group);
    }
  }

  return [...groups]
    .map(([label, { count, senders, days }]) => {
      const sorted = days.toSorted();
      return {
        label,
        count,
        senders: senders.size,
        first: sorted[0] ?? "",
        last: sorted.at(-1) ?? "",
        days: new Set(days).size,
      };
    })
    .filter((group) => group.count >= minCount && group.days >= minDays)
    .map(({ days: _days, ...group }) => group)
    .toSorted((a, b) => b.count - a.count || compareText(a.label, b.label));
}
