/**
 * The GeoGames family: GeoSports, GeoHistory, GeoScreen and others on the same engine.
 *
 * A share is a header, a score out of 1,000, five round emojis and the game's domain:
 *
 * ```
 * GeoSports · Dec 7th
 * 693 / 1,000
 * 🟢🟡🟢🔴🟡
 * www.geosports.app
 * ```
 *
 * The header and score lines are required. The rounds and domain lines are taken when
 * present: players often delete the domain, or write a comment where it would be.
 *
 * @see docs/research/07-game-catalog.md
 */
import { defineGame, type GameFamily, type Share } from "../define";
import { SHARE_DATE_PATTERN, splitEmoji, toShareDate } from "../_text";

/** What differs between GeoGames. */
export interface GeoGamesConfig {
  id: string;
  /** The name exactly as the share header writes it, such as `GeoSports`. */
  name: string;
  /** The play link. Its host is the domain line of a share. */
  url: string;
  /** The game's own top-tier round emoji, better than 🟢: 🏆 for GeoSports. */
  theme: string;
}

/** GeoGames extras on a result. A type, not an interface, so it stays assignable to `ResultMeta`. */
export type GeoMeta = {
  /** The score out of 1,000. */
  score: number;
};

const MAX = 1000;
/** Regex source for the score line, as the game writes it: `1,000` or up to three digits. */
const SCORE_PATTERN = String.raw`(1,000|\d{1,3}) / 1,000`;
/**
 * Round tiers below the themed one (100), best first: 🟢 90–99, 🟡 50–89, 🔴 1–49 and
 * ⚫ 0, a tap on the far side of the globe.
 */
const CIRCLES = ["🟢", "🟡", "🔴", "⚫"];

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/** A host without a leading `www.`, so the domain line matches written either way. */
function withoutWww(host: string): string {
  return host.replace(/^www\./, "");
}

/** The line that starts at `start`, without its line break. */
function lineAt(text: string, start: number): string {
  const end = text.indexOf("\n", start);
  return text.slice(start, end === -1 ? undefined : end);
}

/** Finds every share of one GeoGame in normalized message text. */
function parseGeoGames(config: GeoGamesConfig, text: string): Share<GeoMeta>[] {
  const header = new RegExp(
    `^${escapeRegExp(config.name)} · ${SHARE_DATE_PATTERN}\n${SCORE_PATTERN}$`,
    "gimu",
  );
  const tiers = new Set([config.theme, ...CIRCLES]);
  const domain = withoutWww(new URL(config.url).host.toLowerCase());
  const shares: Share<GeoMeta>[] = [];

  for (const match of text.matchAll(header)) {
    const date = toShareDate(match[1], match[2], match[3]);
    const scoreText = match[4] ?? "";
    const score = Number(scoreText.replace(",", ""));
    if (!date) continue;

    let end = match.index + match[0].length;
    let rounds: string[] | undefined;
    const roundsLine = text[end] === "\n" ? lineAt(text, end + 1) : "";
    const emoji = splitEmoji(roundsLine);
    if (emoji.length === 5 && emoji.join("") === roundsLine && emoji.every((e) => tiers.has(e))) {
      rounds = emoji;
      end += 1 + roundsLine.length;
    }
    const domainLine = text[end] === "\n" ? lineAt(text, end + 1) : "";
    if (
      withoutWww(
        domainLine
          .replace(/^https?:\/\//i, "")
          .replace(/\/$/, "")
          .toLowerCase(),
      ) === domain
    ) {
      end += 1 + domainLine.length;
    }

    shares.push({
      start: match.index,
      end,
      puzzle: date,
      raw: `${scoreText} / 1,000`,
      solved: true,
      perfect: score === MAX,
      ...(rounds && { rounds: rounds.map((tier) => ({ tier })) }),
      meta: { score },
    });
  }
  return shares;
}

/**
 * Defines one GeoGame.
 *
 * Points, perfect and botch rules are provisional until the scoring decision (CH-040):
 * points are the score divided by 10 and a botch is a score under 600, about the bottom
 * 2% of the group's results so far.
 *
 * Perfect is a score of 1,000. It does not look at the rounds, since the line is often
 * left out; five themed emoji (100 each) is the same thing.
 */
export const geoGames: GameFamily<GeoGamesConfig, GeoMeta> = (config) =>
  defineGame<GeoMeta>({
    id: config.id,
    name: config.name,
    url: config.url,
    tags: ["score", "rounds"],
    puzzle: { kind: "dated" },
    better: "higher",
    parse: (text) => parseGeoGames(config, text),
    points: { v: 1, of: (share) => (share.meta?.score ?? 0) / 10 },
    score: { label: "score", max: MAX, of: (result) => result.meta?.score },
    botch: (share) => (share.meta?.score ?? 0) < 600,
  });
