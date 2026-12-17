"use client";

import { cn } from "cn";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getGame } from "@cheap-pop/games";
import { useData } from "@/lib/data/use-data";
import { formatDay, latestPuzzle } from "@/lib/games";
import { latestDate } from "@cheap-pop/stats";
import {
  COLUMNS,
  POINTS,
  leaderboard,
  sortStandings,
  type Column,
  type Scale,
} from "@/lib/leaderboard";
import { nextSort, type Sort } from "@/lib/sort";
import { useSessionState } from "@/lib/session-state";
import { Notice, loadSiteData, pendingView } from "./data-view";
import { GameStats } from "./game-stats";
import { LatestPuzzleCard } from "./puzzle-results";
import { PlayLink } from "./play-link";
import { PlayerName } from "./player-name";
import { RoundChart } from "./round-chart";
import { PointsTable, ScoreDistribution } from "./score-distribution";
import { SortHeader } from "./sort-header";

const DEFAULT_SORT: Sort<Column["id"]> = { column: "average", direction: "best" };

/**
 * How a game's page ranks: on the game's own score (GeoSports out of 1,000, a Wordle's
 * guesses), in the game's own direction. A game this build does not know falls back to
 * points, 0 to 100.
 */
function scaleOf(id: string): { scale: Scale; label: string; caption: string } {
  const def = getGame(id);
  if (!def) return { scale: POINTS, label: "points", caption: "Average points out of 100" };
  const { label, max } = def.score;
  return {
    scale: { of: (result) => def.score.of(result), better: def.better },
    label,
    caption:
      `Average ${label}${max === undefined ? "" : ` out of ${max.toLocaleString("en-US")}`}` +
      (def.better === "lower" ? ". Lower is better" : ""),
  };
}

/**
 * A game's page: where to play it, its stats, its latest puzzle, the leaderboard, rounds where
 * it has them, how each player's scores spread, and its points table.
 */
export function GamePage() {
  const id = useSearchParams().get("id") ?? "";
  const state = useData(loadSiteData);
  const [sort, setSort] = useSessionState(`game-sort:${id}`, DEFAULT_SORT);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const { manifest } = state.data;
  const game = manifest.games.find((candidate) => candidate.id === id);
  if (!game) {
    return (
      <Shell>
        <Notice title="Game not found">
          There is no game called “{id}”.{" "}
          <Link href="/card" className="underline underline-offset-2">
            See all games
          </Link>
          .
        </Notice>
      </Shell>
    );
  }

  const results = state.data.results.filter((result) => result.game === game.id);
  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const { scale, label, caption } = scaleOf(game.id);
  const roundsView = getGame(game.id)?.rounds;
  const withRounds = results.filter((result) => (result.rounds?.length ?? 0) > 0);
  const roundPlayers = manifest.players
    .filter((player) => withRounds.some((result) => result.player === player.id))
    .toSorted((a, b) => a.name.localeCompare(b.name));
  const standings = sortStandings(
    leaderboard(results, manifest.players, scale),
    COLUMNS.find((column) => column.id === sort.column) ?? COLUMNS[2]!,
    sort.direction,
    scale,
  );
  const sortBy = (column: Column["id"]) => setSort(nextSort(sort, column));
  // Best, the widest, gives way to names on a narrow screen unless it is the sort.
  const narrow = (column: Column) =>
    column.id === "best" && sort.column !== "best" && "hidden sm:table-cell";
  const latest = latestPuzzle(results);
  const first = results.reduce((min, result) => (result.date < min ? result.date : min), "9999");
  const dataEnds = latestDate(state.data.results);

  return (
    <Shell>
      <header>
        <div className="flex items-center justify-between gap-4">
          <h1 className="min-w-0 font-heading text-3xl font-bold tracking-tight">{game.name}</h1>
          <PlayLink game={game} />
        </div>
        <p className="text-sm text-muted-foreground">
          {getGame(game.id)?.better === "lower" && "Lower is better · "}
          {results.length.toLocaleString("en-US")} {results.length === 1 ? "result" : "results"}
          {results.length > 0 && ` since ${formatDay(first)}`}
        </p>
        {latest && (
          <p className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs">
            {latest.date === dataEnds ? "Played today" : `Last played ${formatDay(latest.date)}`}
          </p>
        )}
      </header>

      {results.length === 0 ? (
        <Notice title="No results yet">Nobody has posted a {game.name} result so far.</Notice>
      ) : (
        <>
          <GameStats results={results} scale={scale} players={players} dataEnds={dataEnds} />
          {latest && <LatestPuzzleCard latest={latest} players={players} dataEnds={dataEnds} />}

          <section aria-labelledby="leaderboard-heading">
            <h2 id="leaderboard-heading" className="text-lg font-semibold">
              Leaderboard
            </h2>
            <p className="text-sm text-muted-foreground">
              {caption}, all time. Best is the result as it was shared. Sort by any column.
            </p>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th scope="col" className="w-8 py-2 font-normal">
                    #
                  </th>
                  <th scope="col" className="w-full py-2 font-normal">
                    Player
                  </th>
                  {COLUMNS.map((column) => (
                    <SortHeader
                      key={column.id}
                      column={column.id}
                      name={column.name}
                      sort={sort}
                      onSort={sortBy}
                      className={cn("pl-3", narrow(column))}
                    />
                  ))}
                </tr>
              </thead>
              <tbody>
                {standings.map((row) => (
                  <tr key={row.player.id} className="border-b last:border-0">
                    <td className="py-2 pr-2 text-muted-foreground tabular-nums">{row.place}</td>
                    <td className="w-full max-w-0 py-2 font-medium">
                      <PlayerName player={row.player} />
                    </td>
                    {COLUMNS.map((column) => (
                      <td
                        key={column.id}
                        className={cn(
                          "py-2 pl-3 text-right whitespace-nowrap tabular-nums",
                          column.id === sort.column && "font-semibold",
                          narrow(column),
                        )}
                      >
                        {column.text(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {roundsView && withRounds.length > 0 && (
            <RoundChart results={withRounds} view={roundsView} players={roundPlayers} />
          )}

          <ScoreDistribution results={results} scale={scale} label={label} players={players} />
          <PointsTable results={results} scale={scale} />
        </>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full flex-1 max-w-xl flex-col gap-6 p-4 sm:p-6">
      <nav className="text-sm">
        <Link href="/card" className="text-muted-foreground underline-offset-2 hover:underline">
          ← The Card
        </Link>
      </nav>
      {children}
    </main>
  );
}
