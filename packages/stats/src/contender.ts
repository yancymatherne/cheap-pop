/**
 * The number one contender, by rule 8 of ADR-008: a label with no say over the belt. Each
 * puzzle two or more players did is ranked by points, and each player gets a place share,
 * (players − place + 1) ÷ players, tied players sharing the average of the places they
 * cover. The day's contender is the player, other than that day's champion, with the
 * highest sum; a tie names nobody.
 */
import { compareText, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { puzzleDays, titleHistory, type PuzzleDay, type Reign } from "./belt";
import { latestDate } from "./periods";
import { perResults } from "./per-results";

type Played = Pick<Result, "player" | "date" | "game" | "puzzle" | "points">;

/** Each player's sum of place shares on one day. A puzzle nobody else did is left out. */
export function placeShareTotals(day: PuzzleDay): Map<PlayerId, number> {
  const byPuzzle = new Map<string, [PlayerId, number][]>();
  for (const [player, puzzles] of day) {
    for (const [puzzle, points] of puzzles) {
      byPuzzle.set(puzzle, [...(byPuzzle.get(puzzle) ?? []), [player, points]]);
    }
  }
  const shares = new Map<PlayerId, number>();
  for (const scores of byPuzzle.values()) {
    const players = scores.length;
    if (players < 2) continue;
    for (const [player, points] of scores) {
      // Places run from 1 to `players`; ties cover a run of them and share its average.
      const above = scores.filter(([, other]) => other > points).length;
      const tied = scores.filter(([, other]) => other === points).length;
      const place = above + (tied + 1) / 2;
      shares.set(player, (shares.get(player) ?? 0) + (players - place + 1) / players);
    }
  }
  return shares;
}

/** The champion at the end of `date`, if the belt was held. */
const championOn = (reigns: readonly Reign[], date: IsoDate) =>
  reigns.find((reign) => reign.from <= date && (reign.to === undefined || date <= reign.to))
    ?.player;

/** One day's number one contender. */
export interface ContenderDay {
  date: IsoDate;
  player: PlayerId;
}

/**
 * Each full day's number one contender, oldest first: every day before the newest date in
 * the results, whose results may still be coming in. Days with a tie at the top, or nobody
 * sharing a puzzle, have none. Shared: never change it.
 */
export const contenderHistory = perResults(
  (results: readonly Played[]): readonly ContenderDay[] => {
    if (results.length === 0) return [];
    const latest = latestDate(results);
    const reigns = titleHistory(results);
    return [...puzzleDays(results)]
      .filter(([date]) => date < latest)
      .toSorted(([a], [b]) => compareText(a, b))
      .flatMap(([date, day]) => {
        const champion = championOn(reigns, date);
        const [first, second] = [...placeShareTotals(day)]
          .filter(([player]) => player !== champion)
          .toSorted((a, b) => b[1] - a[1]);
        return first && (!second || second[1] < first[1]) ? [{ date, player: first[0] }] : [];
      });
  },
);
