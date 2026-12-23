import type { Result } from "@cheap-pop/core";
import type { Scale } from "./leaderboard";

/** A tick on a score axis: its score, and what that score has been worth in points. */
export interface ScoreTick {
  value: number;
  /** "80", "20–33" where the score does not settle the points, or "" when nothing says. */
  points: string;
}

/** A game's score axis: its ticks and the fail row. */
export interface ScoreAxis {
  /** Best first. */
  ticks: ScoreTick[];
  /** Where results with no score are drawn, a step past the worst tick; only when there are some. */
  fail?: ScoreTick;
}

/** Over this best possible, a game's ticks fall every 20 points; at or under it, on whole scores. */
const SMALL_MAX = 10;

/** The smallest of 1, 2, 2.5 or 5 times a power of ten that is at least `raw`. */
function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map((step) => step * power).find((step) => step >= raw) ?? raw;
}

/** Rounds away floating-point dust, so 0.1 + 0.2 reads as 0.3. */
const tidy = (value: number) => Math.round(value * 1e9) / 1e9;

/** `value` rounded to a multiple of `step`, up or down. */
const roundTo = (value: number, step: number, up: boolean) =>
  tidy((up ? Math.ceil(value / step - 1e-9) : Math.floor(value / step + 1e-9)) * step);

/** "80", or "20–33" when the values differ; "" when there are none. */
function range(values: readonly number[]): string {
  if (values.length === 0) return "";
  const least = Math.round(Math.min(...values));
  const most = Math.round(Math.max(...values));
  return least === most ? `${least}` : `${least}–${most}`;
}

/**
 * Points as a straight line of the score, when every scored result lies on one (within half a
 * point): the score out of the best possible, Tightrope's capped one and The Loop's 20 a try
 * all do. `undefined` when they don't (Connections' 100, 80, 67, 57) or one score says nothing.
 */
function linearPoints(scored: readonly { value: number; points: number }[]) {
  const byValue = scored.toSorted((a, b) => a.value - b.value);
  const low = byValue[0];
  const high = byValue.at(-1);
  if (!low || !high || low.value === high.value) return undefined;
  const slope = (high.points - low.points) / (high.value - low.value);
  const at = (value: number) => low.points + slope * (value - low.value);
  return scored.every((point) => Math.abs(point.points - at(point.value)) < 0.5)
    ? (value: number) => Math.min(100, Math.max(0, at(value)))
    : undefined;
}

/**
 * The score axis for a game's results. It runs from the best end, the game's best possible or
 * the best seen, to the round tick at or past the worst result rather than to 0, so a game
 * everyone scores well at fills the chart. A game with a best possible over 10 has a tick every
 * 20 points (200 of GeoSports' 1,000, 540 of Tightrope's 2,700); smaller scores tick on whole
 * numbers, every 2 when they span more than 6. `undefined` when no result has a score.
 */
export function scoreAxis(results: readonly Result[], scale: Scale): ScoreAxis | undefined {
  const scored = results.flatMap((result) => {
    const value = scale.of(result);
    return value === undefined ? [] : [{ value, points: result.points }];
  });
  if (scored.length === 0) return undefined;
  const seen = scored.map((point) => point.value);
  const higher = scale.better === "higher";
  const best = higher ? (scale.max ?? Math.max(...seen)) : Math.min(...seen);
  const worst = higher ? Math.min(...seen) : Math.max(...seen);
  const span = Math.abs(best - worst);
  const step =
    scale.max !== undefined && scale.max > SMALL_MAX
      ? scale.max / 5
      : span <= 6
        ? 1
        : span <= 12
          ? 2
          : niceStep(span / 5);

  // Round each end out to a tick; the best end stays put when it is the game's best possible.
  const top = higher && scale.max !== undefined ? best : roundTo(best, step, higher);
  const bottom = roundTo(worst, step, !higher);
  const count = Math.max(1, Math.round(Math.abs(top - bottom) / step));
  const toward = higher ? -1 : 1;
  const tickAt = (index: number) => tidy(top + toward * index * step);
  // No score is below 0: an odd best possible stepping by 2 would pass it (7, 5, 3, 1, −1),
  // so the last tick stops at 0 instead.
  const values = [
    ...new Set(
      Array.from({ length: count + 1 }, (_, index) =>
        higher ? Math.max(0, tickAt(index)) : tickAt(index),
      ),
    ),
  ];

  const line = linearPoints(scored);
  const pointsAt = (tick: number) =>
    line
      ? `${Math.round(line(tick))}`
      : range(scored.filter((point) => point.value === tick).map((point) => point.points));
  const fails = results.filter((result) => scale.of(result) === undefined);
  return {
    ticks: values.map((value) => ({ value, points: pointsAt(value) })),
    ...(fails.length > 0 && {
      fail: {
        value: tidy((values.at(-1) ?? top) + toward * step),
        points: range(fails.map((result) => result.points)),
      },
    }),
  };
}
