/**
 * Reads MapTap shares:
 *
 * ```
 * www.maptap.gg December 7
 * 87🎓 87🎓 75😂 91👑 85💫
 * Final score: 852
 * ```
 *
 * Five rounds score 0 to 100 each, and the final score weighs them 1, 1, 2, 3, 3, out of
 * 1,000 (every share in the group's history adds up that way). The emoji after a round is
 * the game's reaction to its score, and older shares leave it out.
 *
 * The header and rounds lines are required. The score is always worked out from the
 * rounds, as it matches every final line in the history; the final score line, when
 * present, only ends the share (two shares leave it out). A comment typed on it is not
 * part of the share. A comment typed after the rounds ends the share there.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { SHARE_DATE_PATTERN, canonicalEmoji, splitEmoji, toShareDate } from "../_text";

export type MapTapMeta = {
  /** The final score out of 1,000. */
  score: number;
};

/** How much each round counts toward the final score. */
export const ROUND_WEIGHTS = [1, 1, 2, 3, 3] as const;
const ROUND_MAX = 100;

const HEADER = new RegExp(
  String.raw`^(?:https?://)?(?:www\.)?maptap\.gg ${SHARE_DATE_PATTERN}\n([^\n]+)$`,
  "gimu",
);
const ROUND = /^(\d{1,3})(.*)$/u;
/** The final line, taken only to end the share there: the score comes from the rounds. */
const FINAL = /^Final score: \d{1,4}\b/iu;

interface Round {
  value: number;
  max: number;
  tier?: string;
}

/**
 * The five rounds that start a line, each a score up to 100 with at most one emoji after
 * it, and their length; anything after them is a comment, unless it starts with a digit.
 * Null when there are not exactly five.
 */
function readRounds(line: string): { rounds: Round[]; length: number } | null {
  const all = line.split(" ");
  const parts = all.slice(0, ROUND_WEIGHTS.length);
  // A sixth score is a misread line, not a comment.
  if (parts.length !== ROUND_WEIGHTS.length || /^\d/.test(all[parts.length] ?? "")) return null;
  const rounds: Round[] = [];
  for (const part of parts) {
    const match = ROUND.exec(part);
    const value = Number(match?.[1]);
    const tier = match?.[2] ?? "";
    if (!match || value > ROUND_MAX) return null;
    const emoji = splitEmoji(tier);
    if (tier && (emoji.length !== 1 || emoji[0] !== canonicalEmoji(tier))) return null;
    rounds.push(tier ? { value, max: ROUND_MAX, tier } : { value, max: ROUND_MAX });
  }
  return { rounds, length: parts.join(" ").length };
}

/** The final score worked out from round scores. */
export function weightedScore(values: readonly number[]): number {
  return values.reduce((sum, value, i) => sum + value * (ROUND_WEIGHTS[i] ?? 0), 0);
}

/** Finds every MapTap share in normalized message text. */
export function parse(text: string): Share<MapTapMeta>[] {
  const shares: Share<MapTapMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const puzzle = toShareDate(match[1], match[2], match[3]);
    const line = match[4] ?? "";
    const read = readRounds(line);
    if (!puzzle || !read) continue;
    const { rounds } = read;

    let end = match.index + match[0].length - line.length + read.length;
    // A comment after the rounds ends the share; otherwise the final score line may follow.
    const final = text[end] === "\n" ? FINAL.exec(text.slice(end + 1)) : null;
    if (final) end += 1 + final[0].length;
    const score = weightedScore(rounds.map((round) => round.value));

    shares.push({
      start: match.index,
      end,
      puzzle,
      raw: String(score),
      solved: true,
      perfect: rounds.every((round) => round.value === ROUND_MAX),
      rounds,
      meta: { score },
    });
  }
  return shares;
}
