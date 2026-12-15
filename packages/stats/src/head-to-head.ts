/**
 * Same-day head-to-head: every pair of players who played the same game's same puzzle.
 *
 * More points wins, equal points is a tie. Within one game, points follow the game's own
 * score, with one refinement: Connections fails all count as four mistakes, but points
 * (ADR-004) credit the groups found, so finding two beats finding one.
 */
import type { PlayerId, Result } from "@cheap-pop/core";

/** One pair's record over every puzzle both played, from `player`'s side. */
export interface PairRecord {
  player: PlayerId;
  opponent: PlayerId;
  wins: number;
  losses: number;
  ties: number;
}

type Scored = Pick<Result, "game" | "puzzle" | "player" | "points">;

/**
 * Each pair's wins, losses and ties, from both sides: one record for each player against
 * each opponent, so a player's records are the ones where they are `player`. A puzzle only
 * one player played makes no matchup.
 */
export function headToHead(results: readonly Scored[]): PairRecord[] {
  const byPuzzle = Map.groupBy(results, (result) => `${result.game}|${result.puzzle}`);
  const pairs = new Map<string, PairRecord>();

  for (const played of byPuzzle.values()) {
    const sorted = played.toSorted((a, b) => a.player.localeCompare(b.player));
    sorted.forEach((one, index) => {
      for (const other of sorted.slice(index + 1)) {
        const key = `${one.player}|${other.player}`;
        const pair = pairs.get(key) ?? {
          player: one.player,
          opponent: other.player,
          wins: 0,
          losses: 0,
          ties: 0,
        };
        if (one.points > other.points) pair.wins += 1;
        else if (one.points < other.points) pair.losses += 1;
        else pair.ties += 1;
        pairs.set(key, pair);
      }
    });
  }
  return [...pairs.values()].flatMap((pair) => [
    pair,
    {
      player: pair.opponent,
      opponent: pair.player,
      wins: pair.losses,
      losses: pair.wins,
      ties: pair.ties,
    },
  ]);
}
