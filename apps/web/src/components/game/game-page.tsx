"use client";

import { byId, count, formatDay } from "@cheap-pop/core";
import { cn } from "cn";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getGame } from "@cheap-pop/games";
import { latestDate } from "@cheap-pop/stats";
import { useData } from "@/lib/data/use-data";
import { isToday, latestPuzzle } from "@/lib/games";
import { COLUMNS, gameScale, leaderboard, sortStandings, type Column } from "@/lib/leaderboard";
import { nextSort, type Sort } from "@/lib/sort";
import { useSessionState } from "@/lib/session-state";
import { usePageTitle } from "@/lib/use-page-title";
import { Notice, loadSiteData, pendingView } from "../data-view";
import { GameStats } from "./game-stats";
import { LatestPuzzleCard } from "./puzzle-results";
import { LatestResults } from "../latest-results";
import { PlayLink } from "../play-link";
import { PlayerName } from "../player-name";
import { RoundChart } from "./round-chart";
import { PointsTable, ScoreDistribution } from "./score-distribution";
import { SortHeader } from "../sort-header";
import { Shell } from "../shell";
import { Section } from "../section";
import { PageHeader } from "../page-header";

const TO_CARD = { href: "/card", label: "The Card" };

const DEFAULT_SORT: Sort<Column["id"]> = { column: "average", direction: "best" };

/**
 * A game's page: where to play it, its stats, its latest puzzle, the leaderboard, rounds where
 * it has them, how each player's scores spread, and its points table.
 */
export function GamePage() {
  const id = useSearchParams().get("id") ?? "";
  const state = useData(loadSiteData);
  const [sort, setSort] = useSessionState(`game-sort:${id}`, DEFAULT_SORT);
  const game =
    state.status === "ready"
      ? state.data.manifest.games.find((candidate) => candidate.id === id)
      : undefined;
  usePageTitle(game?.name);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_CARD}>{pending}</Shell>;

  const { manifest } = state.data;
  if (!game) {
    return (
      <Shell back={TO_CARD}>
        <Notice title={id ? "Game not found" : "No game chosen"}>
          {id && `There is no game called “${id}”. `}
          <Link href="/card" className="underline underline-offset-2">
            See all games
          </Link>
          .
        </Notice>
      </Shell>
    );
  }

  const results = state.data.results.filter((result) => result.game === game.id);
  const players = byId(manifest.players);
  const { scale, label, caption } = gameScale(game.id);
  const roundsView = getGame(game.id)?.rounds;
  const withRounds = results.filter((result) => (result.rounds?.length ?? 0) > 0);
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
  const lastPuzzle = latestPuzzle(results);
  // The newest date in all the data: a game not played in a year shows the year.
  const latest = latestDate(state.data.results);
  const first = results.reduce((min, result) => (result.date < min ? result.date : min), "9999");

  return (
    <Shell back={TO_CARD}>
      <PageHeader
        title={game.name}
        action={<PlayLink game={game} />}
        subtitle={
          <>
            {getGame(game.id)?.better === "lower" && "Lower is better · "}
            {count(results.length, "result")}
            {results.length > 0 && ` since ${formatDay(first, latest)}`}
          </>
        }
      >
        {lastPuzzle && (
          <p className="mt-2 inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs">
            {isToday(lastPuzzle.date)
              ? "Played today"
              : `Last played ${formatDay(lastPuzzle.date, latest)}`}
          </p>
        )}
      </PageHeader>

      {results.length === 0 ? (
        <Notice title="No results yet">Nobody has posted a {game.name} result so far.</Notice>
      ) : (
        <>
          <GameStats results={results} scale={scale} players={players} latest={latest} />
          {lastPuzzle && <LatestPuzzleCard puzzle={lastPuzzle} players={players} latest={latest} />}

          <Section
            id="leaderboard-heading"
            title="Leaderboard"
            about={`${caption}. Best is the result as it was shared. Sort by any column.`}
          >
            <table className="w-full text-sm">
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
          </Section>

          {roundsView && withRounds.length > 0 && (
            <RoundChart results={withRounds} view={roundsView} players={manifest.players} />
          )}

          <ScoreDistribution results={results} scale={scale} label={label} players={players} />
          <PointsTable results={results} scale={scale} />

          <LatestResults
            results={results}
            players={players}
            games={byId(manifest.games)}
            latest={latest}
            opens="player"
          />
        </>
      )}
    </Shell>
  );
}
