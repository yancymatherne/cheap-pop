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
 * part of the share.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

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

/** Five rounds, each a score up to 100 with at most one emoji after it, or null. */
function readRounds(line: string): Round[] | null {
  const parts = line.split(" ");
  if (parts.length !== ROUND_WEIGHTS.length) return null;
  const rounds: Round[] = [];
  for (const part of parts) {
    const match = ROUND.exec(part);
    const value = Number(match?.[1]);
    const tier = match?.[2] ?? "";
    if (!match || value > ROUND_MAX) return null;
    if (tier && splitEmoji(tier).length !== 1) return null;
    rounds.push(tier ? { value, max: ROUND_MAX, tier } : { value, max: ROUND_MAX });
  }
  return rounds;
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
    const rounds = readRounds(match[4] ?? "");
    if (!puzzle || !rounds) continue;

    let end = match.index + match[0].length;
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
