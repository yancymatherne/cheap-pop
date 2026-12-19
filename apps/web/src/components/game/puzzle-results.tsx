import { formatDay, type IsoDate, type Player } from "@cheap-pop/core";
import { isToday, puzzleNumber, type PuzzleResults } from "@/lib/games";
import { PlayerName } from "../player-name";
import { RoundDetail } from "./round-detail";
import { Section } from "../section";

/** A puzzle's name: "Puzzle #1,276" for a numbered one, else `daily` ("Latest puzzle"). */
export const puzzleName = (puzzle: PuzzleResults, daily: string) => {
  const number = puzzleNumber(puzzle.puzzle);
  return number === undefined ? daily : `Puzzle ${number}`;
};

/** "Dec 8 · 2 of 4 posted". */
export function postedLine(puzzle: PuzzleResults, latest: IsoDate): string {
  const posted = puzzle.rows.filter((row) => row.result).length;
  return `${formatDay(puzzle.date, latest)} · ${posted} of ${puzzle.rows.length} posted`;
}

/** A game's latest puzzle (the Game mockup), headed with its number and who has posted. */
export function LatestPuzzleCard({
  puzzle,
  players,
  latest,
}: {
  puzzle: PuzzleResults;
  players: ReadonlyMap<string, Player>;
  /** The newest date in all the data, for how dates read. */
  latest: IsoDate;
}) {
  return (
    <Section
      id="latest-heading"
      title={puzzleName(puzzle, "Latest puzzle")}
      aside={postedLine(puzzle, latest)}
    >
      <PuzzleRows puzzle={puzzle} players={players} />
    </Section>
  );
}

/**
 * Each player's tiles in the game's own emoji and their result as text, then everyone who has
 * not posted the puzzle.
 */
export function PuzzleRows({
  puzzle,
  players,
}: {
  puzzle: PuzzleResults;
  players: ReadonlyMap<string, Player>;
}) {
  return (
    <ul className="divide-y rounded-2xl border bg-card">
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
                {Math.round(result.points)} points
              </span>
            </span>
          ) : (
            <span className="text-muted-foreground">
              {isToday(puzzle.date) ? "not yet" : "no result"}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
