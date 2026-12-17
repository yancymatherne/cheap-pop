import { cn } from "cn";
import type { IsoDate, Player } from "@cheap-pop/core";
import { formatDay, puzzleNumber, type PuzzleResults } from "@/lib/games";
import { PlayerName } from "./player-name";
import { RoundDetail } from "./round-detail";

/** A puzzle's name: "Puzzle #1,276" for a numbered one, else `daily` ("Latest puzzle"). */
export const puzzleName = (puzzle: PuzzleResults, daily: string) => {
  const number = puzzleNumber(puzzle.puzzle);
  return number === undefined ? daily : `Puzzle ${number}`;
};

/** "Dec 8 · 2 of 4 posted". */
export function postedLine(puzzle: PuzzleResults): string {
  const posted = puzzle.rows.filter((row) => row.result).length;
  return `${formatDay(puzzle.date)} · ${posted} of ${puzzle.rows.length} posted`;
}

/** A game's latest puzzle (the Game mockup), headed with its number and who has posted. */
export function LatestPuzzleCard({
  latest,
  players,
  dataEnds,
}: {
  latest: PuzzleResults;
  players: ReadonlyMap<string, Player>;
  /** The newest date in all the data: a puzzle from that day may still be posted. */
  dataEnds: IsoDate;
}) {
  return (
    <section aria-labelledby="latest-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="latest-heading" className="font-heading text-lg font-bold">
          {puzzleName(latest, "Latest puzzle")}
        </h2>
        <p className="text-sm text-muted-foreground">{postedLine(latest)}</p>
      </div>
      <PuzzleRows puzzle={latest} players={players} dataEnds={dataEnds} className="mt-2" />
    </section>
  );
}

/**
 * Each player's tiles in the game's own emoji and their result as text, then everyone who has
 * not posted the puzzle.
 */
export function PuzzleRows({
  puzzle,
  players,
  dataEnds,
  className,
}: {
  puzzle: PuzzleResults;
  players: ReadonlyMap<string, Player>;
  dataEnds: IsoDate;
  className?: string;
}) {
  return (
    <ul className={cn("divide-y rounded-2xl border bg-card", className)}>
      {puzzle.rows.map(({ player, result }) => (
        <li key={player} className="flex items-center gap-3 px-4 py-3 text-sm">
          <span className="flex min-w-0 flex-1 flex-col gap-1 font-medium">
            <PlayerName player={players.get(player)} />
            {/* Under the name, so a long row of tiles never squeezes it. */}
            {result?.rounds && (
              <span aria-hidden="true" className="ml-7 text-base leading-none">
                <RoundDetail rounds={result.rounds} tiles />
              </span>
            )}
          </span>
          {result ? (
            <span className="shrink-0 text-right">
              <span className="block font-semibold whitespace-nowrap tabular-nums">
                {result.raw}
              </span>
              <span className="block text-xs text-muted-foreground tabular-nums">
                {Math.round(result.points)} pts
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">
              {puzzle.date === dataEnds ? "not yet" : "no result"}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
