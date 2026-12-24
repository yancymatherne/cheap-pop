import { count, formatDay, type IsoDate, type PlayerId, type Result } from "@cheap-pop/core";
import { isToday, puzzleNumber, type PuzzleResults } from "@/lib/games";
import { PlayerName } from "../player-name";
import { RoundDetail } from "./round-detail";
import { Section } from "../section";
import { useReadySiteData } from "@/lib/data/site-data";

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
export function LatestPuzzleCard({ puzzle }: { puzzle: PuzzleResults }) {
  const { latest } = useReadySiteData();
  return (
    <Section
      id="latest-heading"
      title={puzzleName(puzzle, "Latest puzzle")}
      aside={postedLine(puzzle, latest)}
    >
      <PuzzleRows puzzle={puzzle} />
    </Section>
  );
}

/**
 * Each player's tiles in the game's own emoji and their result as text, then everyone who has
 * not posted the puzzle.
 */
export function PuzzleRows({ puzzle }: { puzzle: PuzzleResults }) {
  return (
    <ul className="divide-y rounded-2xl border bg-card">
      {puzzle.rows.map(({ player, result }) => (
        <ResultRow
          key={player}
          player={player}
          result={result}
          missing={isToday(puzzle.date) ? "not yet" : "no result"}
        />
      ))}
    </ul>
  );
}

/**
 * One player's result on a puzzle, as a list item: their name with the game's tiles under it,
 * then the result and its points, or `missing` when they have none. The two columns share line
 * heights, so the result lines up with the name and the points with the tiles.
 */
export function ResultRow({
  player,
  result,
  missing,
}: {
  player: PlayerId;
  result: Result | undefined;
  /** What to say for a player with no result, such as "not yet". */
  missing?: string;
}) {
  const { players } = useReadySiteData();
  return (
    <li className="flex items-start gap-3 px-4 py-3 text-sm">
      <span className="flex min-w-0 flex-1 flex-col gap-1 font-medium">
        <PlayerName player={players.get(player)} />
        {/* Under the name, so a long row of tiles never squeezes it. */}
        {result?.rounds && (
          <span aria-hidden="true" className="ml-7 text-base leading-5">
            <RoundDetail rounds={result.rounds} tiles />
          </span>
        )}
      </span>
      {result ? (
        <span className="flex shrink-0 flex-col gap-1 text-right">
          {/* As tall as the name's line, then the tiles' line. */}
          <span className="leading-6 font-semibold whitespace-nowrap tabular-nums">
            {result.raw}
          </span>
          <span className="text-xs leading-5 text-muted-foreground tabular-nums">
            {count(Math.round(result.points), "point")}
          </span>
        </span>
      ) : (
        <span className="leading-6 text-muted-foreground">{missing}</span>
      )}
    </li>
  );
}
