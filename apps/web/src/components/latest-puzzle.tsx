import type { IsoDate, Player } from "@cheap-pop/core";
import { formatDay, puzzleNumber, type LatestPuzzle } from "@/lib/games";
import { PlayerName } from "./player-name";
import { RoundDetail } from "./round-detail";

/**
 * A game's latest puzzle (the Game mockup): each player's tiles in the game's own emoji and
 * their result as text, then everyone who has not posted it.
 */
export function LatestPuzzleCard({
  latest,
  players,
  dataEnds,
}: {
  latest: LatestPuzzle;
  players: ReadonlyMap<string, Player>;
  /** The newest date in all the data: a puzzle from that day may still be posted. */
  dataEnds: IsoDate;
}) {
  const posted = latest.rows.filter((row) => row.result).length;
  const number = puzzleNumber(latest.puzzle);
  return (
    <section aria-labelledby="latest-heading">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="latest-heading" className="font-heading text-lg font-bold">
          {number === undefined ? "Latest puzzle" : `Puzzle ${number}`}
        </h2>
        <p className="text-sm text-muted-foreground">
          {formatDay(latest.date)} · {posted} of {latest.rows.length} posted
        </p>
      </div>
      <ul className="mt-2 divide-y rounded-2xl border bg-card">
        {latest.rows.map(({ player, result }) => (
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
              <>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold whitespace-nowrap tabular-nums">
                    {result.raw}
                  </span>
                  <span className="block text-xs text-muted-foreground tabular-nums">
                    {Math.round(result.points)} pts
                  </span>
                </span>
              </>
            ) : (
              <span className="text-muted-foreground">
                {latest.date === dataEnds ? "not yet" : "no result"}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
