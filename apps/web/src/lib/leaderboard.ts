import type { Player, Result } from "@cheap-pop/core";
import { getGame } from "@cheap-pop/games";
import { ranks } from "@cheap-pop/stats";
import type { Direction } from "./sort";
import { atMostOneDecimal, orDash, whole } from "./format";

/** What a leaderboard ranks on: a number per result, and which way is better. */
export interface Scale {
  /** The number for a result, or `undefined` when it has none (it still counts as played). */
  of(result: Result): number | undefined;
  better: "higher" | "lower";
}

/** Points, 0 to 100: the scale that compares across games. */
export const POINTS: Scale = { of: (result) => result.points, better: "higher" };

/**
 * How a game's page ranks: on the game's own score (GeoSports out of 1,000, a Wordle's
 * guesses), in the game's own direction. A game this build does not know falls back to
 * points, 0 to 100.
 */
export function gameScale(id: string): { scale: Scale; label: string; caption: string } {
  const def = getGame(id);
  if (!def)
    return { scale: POINTS, label: "points", caption: "Average points out of 100, all time" };
  const { label, max, failsLeftOut } = def.score;
  return {
    scale: { of: (result) => def.score.of(result), better: def.better },
    label,
    caption:
      `Average ${label}${max === undefined ? "" : ` out of ${max.toLocaleString("en-US")}`}, all time` +
      (def.better === "lower" ? ". Lower is better" : "") +
      (failsLeftOut ? ". Fails are left out" : ""),
  };
}

/** The mean of a scale over the results that have a value on it; `undefined` when none do. */
export function scaleAverage(results: readonly Result[], scale: Scale): number | undefined {
  const values = results.map((result) => scale.of(result)).filter((value) => value !== undefined);
  return values.length > 0
    ? values.reduce((sum, value) => sum + value, 0) / values.length
    : undefined;
}

/** A number on a scale, turned so higher is better; no value ranks below any value. */
const better = (scale: Scale, value: number | undefined) =>
  value === undefined ? -Infinity : (scale.better === "higher" ? 1 : -1) * value;

/** One player's line in a leaderboard. */
export interface Standing {
  /** 1 for the best; tied players share a place, and the next place skips (1, 2, 2, 4). */
  place: number;
  player: Player;
  /** How many puzzles the player has a result for. */
  played: number;
  /** Mean of the scale over the results that have a value; `undefined` when none do. */
  average: number | undefined;
  /** The player's best result on the scale, as they shared it. */
  best: Result;
}

/**
 * Ranks players by their average on a scale, best first, tied averages sharing a place.
 *
 * No minimum number of plays (ADR-005): everyone is ranked. Results for a player the manifest does not know are
 * left out. Merges need no handling here: ingest files a merged player's results under
 * the player they were merged into.
 */
export function leaderboard(
  results: readonly Result[],
  players: readonly Player[],
  scale: Scale = POINTS,
): Standing[] {
  const byId = new Map(players.map((player) => [player.id, player]));
  const rank = (value: number | undefined) => better(scale, value);

  const grouped = new Map<string, { player: Player; results: Result[] }>();
  for (const result of results) {
    const player = byId.get(result.player);
    if (!player) continue;
    const entry = grouped.get(player.id) ?? { player, results: [] };
    entry.results.push(result);
    grouped.set(player.id, entry);
  }

  const sorted = [...grouped.values()]
    .flatMap(({ player, results: own }) => {
      const [first, ...rest] = own;
      if (!first) return [];
      const best = rest.reduce(
        (top, result) => (rank(scale.of(result)) > rank(scale.of(top)) ? result : top),
        first,
      );
      return [{ player, played: own.length, average: scaleAverage(own, scale), best, place: 0 }];
    })
    .toSorted(
      (a, b) =>
        rank(b.average) - rank(a.average) ||
        b.played - a.played ||
        a.player.name.localeCompare(b.player.name),
    );
  const places = ranks(sorted.map((standing) => rank(standing.average)));
  // The standings were made above, so setting their place in turn changes nothing else.
  for (const [index, standing] of sorted.entries()) standing.place = places[index] ?? index + 1;
  return sorted;
}

export const formatAverage = orDash((value) =>
  value < 100 ? atMostOneDecimal(value) : whole(value),
);

/** A game leaderboard's sortable column: its heading, what it ranks on and how it reads. */
export interface Column {
  id: "played" | "best" | "average";
  name: string;
  /** The standing's value, higher is better whichever way the game's scale runs. */
  rank: (standing: Standing, scale: Scale) => number;
  text: (standing: Standing) => string;
}

export const COLUMNS: readonly Column[] = [
  {
    id: "played",
    name: "Played",
    rank: (standing) => standing.played,
    text: (standing) => standing.played.toString(),
  },
  {
    id: "best",
    name: "Best",
    rank: (standing, scale) => better(scale, scale.of(standing.best)),
    text: (standing) => standing.best.raw,
  },
  {
    id: "average",
    name: "Average",
    rank: (standing, scale) => better(scale, standing.average),
    text: (standing) => formatAverage(standing.average),
  },
];

/**
 * Standings sorted on a column, `best` first or `worst` first, each placed on that column:
 * the most played is 1st when sorting on Played. Ties share a place and keep the order
 * `leaderboard` gave them.
 */
export function sortStandings(
  standings: readonly Standing[],
  column: Column,
  direction: Direction,
  scale: Scale,
): Standing[] {
  const places = ranks(standings.map((standing) => column.rank(standing, scale)));
  const placed = standings.map((standing, index) =>
    Object.assign({}, standing, { place: places[index]! }),
  );
  const order = direction === "best" ? 1 : -1;
  return placed.toSorted((a, b) => order * (a.place - b.place));
}
