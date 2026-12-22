import type { PlayerId, Result } from "@cheap-pop/core";
import { scaleAverage, type Scale } from "./leaderboard";

/**
 * One bar of a game's distribution: a range of its score, both ends included, or the
 * results with no score (an unsolved Revealed) when `from` is undefined.
 */
export interface Bucket {
  label: string;
  from?: number;
  to?: number;
}

/** Scores spanning at most this many whole numbers get a bar each; wider ones are binned. */
const MOST_BARS = 11;

/** Roughly how many bins a wide score is split into. */
const BINS = 6;

/** The smallest of 1, 2 or 5 times a power of ten that is at least `raw`. */
function niceWidth(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((step) => step * power).find((width) => width >= raw) ?? raw;
}

/**
 * The bars for a game's scores, best first: one per value for a small whole-number score
 * (Connections' 0 to 4 mistakes), even-width bins for a wide one (GeoSports' 505 to 988 in
 * bins of 100), and "X" last for results with no score. Best first: the lowest bar first when
 * lower is better. A half score (catfishing.net's 3.5) counts in the bar below it, as each bar
 * holds every score from its own value up to the next bar's.
 */
export function buckets(results: readonly Result[], scale: Scale): Bucket[] {
  const values = results.map((result) => scale.of(result));
  const scored = values.filter((value) => value !== undefined);
  const least = Math.min(...scored);
  const most = Math.max(...scored);
  const width = most - least + 1 <= MOST_BARS ? 1 : niceWidth((most - least + 1) / BINS);
  const bars: Bucket[] = [];
  for (let from = Math.floor(least / width) * width; from <= most; from += width) {
    const to = from + width - 1;
    // A bin holding only the top score (Digit Party's 100) is named by it alone.
    const single = width === 1 || from === most;
    bars.push({ label: single ? `${from}` : `${from}–${to}`, from, to });
  }
  if (scale.better === "higher") bars.reverse();
  if (scored.length < values.length) bars.push({ label: "X" });
  return bars;
}

const inBucket = (bucket: Bucket, value: number | undefined) =>
  bucket.from === undefined
    ? value === undefined
    : value !== undefined && value >= bucket.from && value < (bucket.to ?? bucket.from) + 1;

/** Each bucket with how many of `results` fall in it, in the buckets' order. */
export function counts(
  results: readonly Result[],
  scale: Scale,
  bars: readonly Bucket[],
): { bucket: Bucket; resultCount: number }[] {
  const values = results.map((result) => scale.of(result));
  return bars.map((bucket) => ({
    bucket,
    resultCount: values.filter((value) => inBucket(bucket, value)).length,
  }));
}

/**
 * The points each bar has been worth, rounded, for a score with a bar per value: "80", or
 * "0–43" when the score alone does not settle the points (a failed Connections scores by
 * groups found). Bars nobody has hit read "–".
 */
export function pointsTable(results: readonly Result[], scale: Scale, bars: readonly Bucket[]) {
  return bars.map((bucket) => {
    const points = results
      .filter((result) => inBucket(bucket, scale.of(result)))
      .map((result) => Math.round(result.points));
    const least = Math.min(...points);
    const most = Math.max(...points);
    const text = least === most ? `${least}` : `${least}–${most}`;
    return { label: bucket.label, points: points.length === 0 ? "–" : text };
  });
}

/** The puzzle the group did worst on, among those at least two players did. */
export interface HardestDay {
  puzzle: string;
  date: string;
  average: number;
  fails: number;
}

export function hardestDay(results: readonly Result[], scale: Scale): HardestDay | undefined {
  const sign = scale.better === "higher" ? 1 : -1;
  let hardest: HardestDay | undefined;
  for (const [puzzle, own] of Map.groupBy(results, (result) => result.puzzle)) {
    const [first, second] = own;
    const average = scaleAverage(own, scale);
    if (!first || !second || average === undefined) continue;
    if (hardest === undefined || sign * average < sign * hardest.average) {
      const fails = own.filter((result) => !result.solved).length;
      hardest = { puzzle, date: first.date, average, fails };
    }
  }
  return hardest;
}

/** Each player's results, the most played first. */
export function byPlayer(results: readonly Result[]): [PlayerId, Result[]][] {
  return [...Map.groupBy(results, (result) => result.player)].toSorted(
    ([, a], [, b]) => b.length - a.length,
  );
}
