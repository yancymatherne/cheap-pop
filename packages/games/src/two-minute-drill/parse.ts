/**
 * Reads Two-Minute Drill shares (the NFL daily):
 *
 * ```
 * Two-Minute Drill #6
 * Better than 65% of NFL play-callers
 * Coached like Jonathan Gannon
 * Beat Nick Saban
 * ALA W 🟩🟧🟨🟥🟨🟨🟨🟩
 * Can you beat me? nfl2mindrill.com/?ch=6-65
 * ```
 *
 * A day is a real game's last drive, and you call the plays. From the game's share code:
 * "Better than N% of NFL play-callers" ranks the day's calls against simulated play-callers.
 * The lines after it are optional: how today's players did (`Outcalled N% of today's
 * players`), the nearest head coach by tendencies (`Coached like`), the result against the
 * real coach (`Beat`, `Matched`, `… did better`, `Won, as … did`, `Lost, as … did`, or
 * `Vs the real coaches: W-L` over several drives) and a streak. Then one row per drive: the
 * team, the result (W, L, OT or HT) and a square per call, 🟩 the best call or within half a
 * point of win chance, 🟨 close, 🟧 costly, 🟥 a big miss, averaged into 12 squares when there
 * are more calls (`(N snaps)`). The link ends the share.
 *
 * The header, the ranking line and a row are required. The College edition shares as
 * `Two-Minute Drill College #N` and is not read.
 *
 * @see docs/research/07-game-catalog.md
 */
import type { Share } from "../define";
import { splitEmoji } from "../_text";

export type TwoMinuteDrillMeta = {
  /** The share of simulated NFL play-callers the day's calls beat, 0 to 100. */
  betterThan: number;
  /** Whether the day's result beat the real coach's (`Beat <coach>`). */
  beatCoach: boolean;
};

/** The line for a result better than the real coach's. */
const BEAT_COACH = /^Beat [^\n]{1,40}$/u;

const SHARE = /^Two-Minute Drill #(\d{1,4})\nBetter than (\d{1,3})% of NFL play-callers$/gmu;
/** A drive: the team, the result and a square per call. */
const ROW = /^[A-Z]{2,4} (W|L|OT|HT) ([🟩🟨🟧🟥]{1,12})(?: \(\d{1,3} snaps\))?$/u;
/** The other lines a share may have between the ranking and the link. */
const EXTRA = [
  /^Outcalled \d{1,3}% of today's players$/u,
  /^Coached like [^\n]{1,40}$/u,
  /^(?:Beat|Matched) [^\n]{1,40}$/u,
  /^[^\n]{1,40} did better$/u,
  /^(?:Won|Lost), as [^\n]{1,40} did$/u,
  /^Vs the real coaches: \d{1,2}-\d{1,2}(?:-\d{1,2})?$/u,
  /^🔥 \d{1,4}-day streak$/u,
];
const LINK = /^(?:Can you beat me\? )?(?:https?:\/\/)?(?:www\.)?nfl2mindrill\.com\/[^\s]*$/iu;
/** The best call, or within half a point of win chance. */
const BEST = "🟩";

/** Finds every Two-Minute Drill share in normalized message text. */
export function parse(text: string): Share<TwoMinuteDrillMeta>[] {
  const shares: Share<TwoMinuteDrillMeta>[] = [];
  for (const match of text.matchAll(SHARE)) {
    const [, number, betterThanText] = match;
    const betterThan = Number(betterThanText);
    if (betterThan > 100) continue;
    let end = match.index + match[0].length;
    const results: string[] = [];
    let beatCoach = false;
    const squares: string[] = [];
    for (const line of text.slice(end + 1).split("\n")) {
      const row = ROW.exec(line);
      if (row) {
        results.push(row[1] ?? "");
        squares.push(...splitEmoji(row[2] ?? ""));
      } else if (
        results.length === 0 ? !EXTRA.some((extra) => extra.test(line)) : !LINK.test(line)
      ) {
        break;
      }
      if (results.length === 0 && BEAT_COACH.test(line)) beatCoach = true;
      end += 1 + line.length;
      if (LINK.test(line)) break;
    }
    if (results.length === 0) continue;
    const solved = !results.includes("L");
    shares.push({
      start: match.index,
      end,
      puzzle: { number: Number(number) },
      raw: `${results.join(" ")} · better than ${betterThan}%`,
      solved,
      perfect: solved && squares.every((square) => square === BEST),
      meta: { betterThan, beatCoach },
    });
  }
  return shares;
}
