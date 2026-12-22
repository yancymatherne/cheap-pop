import { byId, mean, type Player, type Result } from "@cheap-pop/core";
import { getGame } from "@cheap-pop/games";
import { placesOf } from "@cheap-pop/stats";
import type { Direction } from "./sort";
import { atMostOneDecimal, orDash, whole } from "./format";
import { formOf } from "./form";

/** What a leaderboard ranks on: a number per result, and which way is better. */
export interface Scale {
  /** The number for a result, or `undefined` when it has none (it still counts as played). */
  of(result: Result): number | undefined;
  better: "higher" | "lower";
  /** The best possible score, when the game has one (GeoSports' 1,000). */
  max?: number;
}

/** Points, 0 to 100: the scale that compares across games. */
export const POINTS: Scale = { of: (result) => result.points, better: "higher", max: 100 };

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
    scale: {
      of: (result) => def.score.of(result),
      better: def.better,
      ...(max !== undefined && { max }),
    },
    label,
    caption:
      `Average ${label}${max === undefined ? "" : ` out of ${max.toLocaleString("en-US")}`}, all time` +
      (def.better === "lower" ? ". Lower is better" : "") +
      (failsLeftOut ? ". Fails are left out" : ""),
  };
}

/** The mean of a scale over the results that have a value on it; `undefined` when none do. */
export function scaleAverage(results: readonly Result[], scale: Scale): number | undefined {
  return mean(results.map((result) => scale.of(result)).filter((value) => value !== undefined));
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
  /** Their form: the average over their last 10 results; `undefined` before they have 10. */
  form: number | undefined;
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
  const known = byId(players);

  const grouped = new Map<string, { player: Player; results: Result[] }>();
  for (const result of results) {
    const player = known.get(result.player);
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
        (top, result) =>
          better(scale, scale.of(result)) > better(scale, scale.of(top)) ? result : top,
        first,
      );
      return [
        {
          player,
          played: own.length,
          average: scaleAverage(own, scale),
          best,
          form: formOf(own, scale),
          place: 0,
        },
      ];
    })
    .toSorted(
      (a, b) =>
        better(scale, b.average) - better(scale, a.average) ||
        b.played - a.played ||
        a.player.name.localeCompare(b.player.name),
    );
  const places = placesOf(sorted.map((standing) => better(scale, standing.average)));
  // The standings were made above, so setting their place in turn changes nothing else.
  for (const [index, standing] of sorted.entries()) standing.place = places[index] ?? index + 1;
  return sorted;
}

export const formatAverage = orDash((value) =>
  value < 100 ? atMostOneDecimal(value) : whole(value),
);

/** A game leaderboard's sortable column: its heading, what it ranks on and how it reads. */
export interface Column {
  id: "played" | "best" | "average" | "form";
  name: string;
  /** The standing's value, higher is better whichever way the game's scale runs. */
  value: (standing: Standing, scale: Scale) => number;
  text: (standing: Standing) => string;
}

/** Each column by its ID. */
export const COLUMN: Readonly<Record<Column["id"], Column>> = {
  played: {
    id: "played",
    name: "Played",
    value: (standing) => standing.played,
    text: (standing) => standing.played.toString(),
  },
  best: {
    id: "best",
    name: "Best",
    value: (standing, scale) => better(scale, scale.of(standing.best)),
    text: (standing) => standing.best.raw,
  },
  average: {
    id: "average",
    name: "Average",
    value: (standing, scale) => better(scale, standing.average),
    text: (standing) => formatAverage(standing.average),
  },
  form: {
    id: "form",
    name: "Last 10",
    value: (standing, scale) => better(scale, standing.form),
    text: (standing) => formatAverage(standing.form),
  },
};

/** The columns in the order shown. */
export const COLUMNS: readonly Column[] = [COLUMN.played, COLUMN.best, COLUMN.average, COLUMN.form];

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
  const places = placesOf(standings.map((standing) => column.value(standing, scale)));
  const placed = standings.map((standing, index) =>
    Object.assign({}, standing, { place: places[index] ?? index + 1 }),
  );
  const order = direction === "best" ? 1 : -1;
  return placed.toSorted((a, b) => order * (a.place - b.place));
}
