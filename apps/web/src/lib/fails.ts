import { compareText, type GameId, type IsoDate, type Result } from "@cheap-pop/core";
import { byPuzzle } from "@cheap-pop/stats";

/** A puzzle that beat everyone who played it: two or more, none of them solving it. */
export interface GroupFail {
  game: GameId;
  puzzle: string;
  date: IsoDate;
  /** Everyone's result, the most points first. */
  results: Result[];
}

/** Every group fail, newest first. */
export function groupFails(results: readonly Result[]): GroupFail[] {
  const fails: GroupFail[] = [];
  for (const puzzle of byPuzzle(results).values()) {
    const [first, second] = puzzle;
    if (!first || !second || puzzle.some((result) => result.solved)) continue;
    fails.push({
      game: first.game,
      puzzle: first.puzzle,
      date: first.date,
      results: puzzle.toSorted((a, b) => b.points - a.points),
    });
  }
  return fails.toSorted((a, b) => compareText(b.date, a.date));
}

/** The games with the most group fails, and how many: more than one game on a tie. */
export function worstOffenders(fails: readonly GroupFail[]): { games: GameId[]; fails: number } {
  const perGame = new Map<GameId, number>();
  for (const fail of fails) perGame.set(fail.game, (perGame.get(fail.game) ?? 0) + 1);
  let most = 0;
  let games: GameId[] = [];
  for (const [game, count] of perGame) {
    if (count > most) {
      most = count;
      games = [game];
    } else if (count === most) {
      games.push(game);
    }
  }
  return { games, fails: most };
}
