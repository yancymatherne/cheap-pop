/**
 * Reads Stat Sharks shares (Box Score):
 *
 * ```
 * Stat Sharks (2026-09-22)
 * Statistic: Home Runs
 *
 * 4/10
 * 🟢🟢🟢🟢🔴
 *
 * https://boxscore.email/games/statsharks
 * ```
 *
 * The header, with the puzzle's ISO date, the day's statistic and the score out of 10 are
 * required, with or without a blank line before the score; the game adds ✨ to a full 10/10.
 * The circles under it, from the game's share code, are a run of 🟢, one per right pick,
 * ending at the first 🔴, a wrong one: taken when present, and checked against the score.
 * Endless mode shares as `Stat Sharks endless` and is not read. A link to the game straight after them, or after one blank line, is part of
 * the share.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { splitEmoji } from "../_text";

export type StatSharksMeta = {
  /** Right answers in a row, out of 10. */
  score: number;
  /** The day's statistic, such as `Home Runs`. */
  statistic: string;
};

/** Questions in a puzzle: a run that never misses ends at 10. */
export const QUESTIONS = 10;

const SHARE =
  /^Stat Sharks \((\d{4})-(\d{2})-(\d{2})\)\nStatistic: ([^\n]{1,40})\n\n?(\d{1,2})\/10(?: ✨)?$/gmu;
/** The run of circles, straight after the score line (sticky). */
const CIRCLES = /\n(🟢{0,10}🔴?)(?=\n|$)/uy;
/** The game's link, straight after the circles or after one blank line (sticky). */
const LINK = /\n\n?(?:https?:\/\/)?(?:www\.)?boxscore\.email\/games\/statsharks\/?(?=\n|$)/iuy;

/** Finds every Stat Sharks share in normalized message text. */
export function parse(text: string): Share<StatSharksMeta>[] {
  const shares: Share<StatSharksMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, year, month, day, statistic = "", digits] = match;
    const score = Number(digits);
    if (score > QUESTIONS) continue;
    let end = match.index + match[0].length;
    CIRCLES.lastIndex = end;
    const circles = CIRCLES.exec(text);
    // A run whose greens disagree with the score is not this share's.
    if (
      circles?.[1] &&
      splitEmoji(circles[1]).filter((circle) => circle === "🟢").length === score
    ) {
      end += circles[0].length;
      LINK.lastIndex = end;
      const link = LINK.exec(text);
      if (link) end += link[0].length;
    }
    shares.push({
      start: match.index,
      end,
      puzzle: { year: Number(year), month: Number(month), day: Number(day) },
      raw: `${score}/10`,
      solved: true,
      perfect: score === QUESTIONS,
      meta: { score, statistic },
    });
  }
  return shares;
}
