/** Every record: the generic ones here, then each game's own. */
import type { RecordDef } from "@cheap-pop/core";
import { games, type GameDef } from "@cheap-pop/games";
import { ratingMetric } from "../rating";
import { longestReign, mostDaysAsChampion, mostReigns } from "./belt";
import { bestWeek } from "./from-metric";
import { longestStreak } from "./longest-streak";
import { mostInADay } from "./most-in-a-day";
import { perfectRun } from "./perfect-run";

export const records = [
  bestWeek(ratingMetric, (rating) => rating.toFixed(1)),
  longestReign,
  mostReigns,
  mostDaysAsChampion,
  longestStreak,
  perfectRun,
  mostInADay,
  ...games.flatMap((game) => game.records ?? []),
];

/**
 * The records held within one game, to work out on that game's results alone: perfects in a
 * row, then the game's own.
 */
export const recordsIn = (game: GameDef): readonly RecordDef[] => [
  perfectRun,
  ...(game.records ?? []),
];
