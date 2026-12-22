/**
 * Reads Krillion shares:
 *
 * ```
 * Krillion #145 🦐
 * 335
 *
 * 🫧🐟🏮🦑🦑🦑🐟
 * ```
 *
 * The total is out of 700: seven prompts, each scored by how rare the answer is. Each
 * prompt's emoji is its tier, kept as shared: the game does not show a tier's points
 * (the values worked out from the group's shares are in the catalog). The 🦐 after the
 * number is the game's logo, the same every day.
 *
 * The header and total are required; the emoji line is taken when present, after a blank
 * line or straight under the total.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { canonicalEmoji, splitEmoji } from "../_text";

export type KrillionMeta = {
  /** The total out of 700. */
  score: number;
};

/** Prompts in a puzzle. */
export const PROMPTS = 7;
/** The most a prompt can score: One in a Krillion. */
export const PROMPT_MAX = 100;

/** One in a Krillion, the rarest answer, also called the gem: the most a prompt scores. */
export const ONE_IN_A_KRILLION = "🌟";

/** Each tier's points (research/07). */
export const TIER_POINTS: Record<string, number> = {
  [ONE_IN_A_KRILLION]: PROMPT_MAX,
  "🏮": 85,
  "🦑": 60,
  "🐟": 30,
  "🤡": 15,
  "🫧": 10,
  "⬛": 0,
};

const HEADER = /^Krillion #(\d{1,5})(?: 🦐)?\n(\d{1,3})$/gmu;

/** The seven tier emoji on the line starting at `start`, or null. */
function readTiers(text: string, start: number): { tiers: string[]; end: number } | null {
  const stop = text.indexOf("\n", start);
  const line = text.slice(start, stop === -1 ? undefined : stop);
  const tiers = splitEmoji(line);
  if (tiers.length !== PROMPTS || tiers.join("") !== canonicalEmoji(line)) return null;
  return { tiers, end: start + line.length };
}

/** Finds every Krillion share in normalized message text. */
export function parse(text: string): Share<KrillionMeta>[] {
  const shares: Share<KrillionMeta>[] = [];
  for (const match of text.matchAll(HEADER)) {
    const score = Number(match[2]);
    if (score > PROMPTS * PROMPT_MAX) continue;
    let end = match.index + match[0].length;
    const found =
      text[end] === "\n"
        ? (readTiers(text, end + 1) ?? (text[end + 1] === "\n" ? readTiers(text, end + 2) : null))
        : null;
    if (found) end = found.end;

    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(match[1]) },
      raw: String(score),
      solved: true,
      perfect: score === PROMPTS * PROMPT_MAX,
      ...(found && { rounds: found.tiers.map((tier) => ({ tier })) }),
      meta: { score },
    });
  }
  return shares;
}
