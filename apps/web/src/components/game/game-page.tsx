"use client";

import { count, formatDay } from "@cheap-pop/core";
import { cn } from "cn";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getGame } from "@cheap-pop/games";
import { earliestDate } from "@cheap-pop/stats";
import { isToday, latestPuzzle } from "@/lib/games";
import {
  COLUMN,
  COLUMNS,
  gameScale,
  leaderboard,
  sortStandings,
  type Column,
} from "@/lib/leaderboard";
import { nextSort, type Sort } from "@/lib/sort";
import { useSessionState } from "@/lib/session-state";
import { usePageTitle } from "@/lib/use-page-title";
import { useReadySiteData } from "@/lib/data/site-data";
import { Notice, WhenReady } from "../data-view";
import { GameBadgesAndRecords } from "./game-badges-records";
import { GameStats } from "./game-stats";
import { LatestPuzzleCard } from "./puzzle-results";
import { LatestResults } from "../latest-results";
import { PlayLink } from "../play-link";
import { PlayerName } from "../player-name";
import { RoundChart } from "./round-chart";
import { ScoreChart } from "./score-chart";
import { SortHeader } from "../sort-header";
import { Shell } from "../shell";
import { Section } from "../section";
import { PageHeader } from "../page-header";
import { PAGES } from "@/lib/pages";

const DEFAULT_SORT: Sort<Column["id"]> = { column: "average", direction: "best" };
/** A saved sort on a column this build still has. */
const knownColumn = (saved: Sort<Column["id"]>) => Object.hasOwn(COLUMN, saved.column);

/**
 * Columns that give way to names on a narrow screen unless they are the sort: Best, the widest,
 * below 640 px, and Played below 400 px, so names still read on the narrowest phones.
 */
const NARROW: Partial<Record<Column["id"], string>> = {
  best: "hidden sm:table-cell",
  played: "hidden min-[400px]:table-cell",
};

/**
 * A game's page: where to play it, its stats, its latest puzzle, the leaderboard, every result
 * by day with each player's form, and rounds where it has them.
 */
export function GamePage() {
  return (
    <Shell back={PAGES.card}>
      <WhenReady>
        <GameContent />
      </WhenReady>
    </Shell>
  );
}

function GameContent() {
  const id = useSearchParams().get("id") ?? "";
  const { manifest, games, latest, results: allResults } = useReadySiteData();
  const [sort, setSort] = useSessionState(`game-sort:${id}`, DEFAULT_SORT, knownColumn);
  const game = games.get(id);
  usePageTitle(game?.name);

  if (!game) {
    return (
      <Notice title={id ? "Game not found" : "No game chosen"}>
        {id && `There is no game called “${id}”. `}
        <Link href={PAGES.card.href} className="underline underline-offset-2">
          See all games
        </Link>
        .
      </Notice>
    );
  }

  const results = allResults.filter((result) => result.game === game.id);
  const { scale, caption } = gameScale(game.id);
  // Its definition, for what the published data does not say: its rounds, its direction.
  const definition = getGame(game.id);
  const roundsView = definition?.rounds;
  const withRounds = results.filter((result) => (result.rounds?.length ?? 0) > 0);
  const standings = sortStandings(
    leaderboard(results, manifest.players, scale),
    COLUMN[sort.column],
    sort.direction,
    scale,
  );
  const sortBy = (column: Column["id"]) => setSort(nextSort(sort, column));
  const narrow = (column: Column) => column.id !== sort.column && NARROW[column.id];
  const lastPuzzle = latestPuzzle(results);
  const first = earliestDate(results);

  return (
    <>
      <PageHeader
        title={game.name}
        action={<PlayLink game={game} />}
        subtitle={
          <>
            {definition?.better === "lower" && "Lower is better · "}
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
          <GameStats results={results} scale={scale} cannotFail={definition?.cannotFail === true} />
          {lastPuzzle && <LatestPuzzleCard puzzle={lastPuzzle} />}

          <Section
            id="leaderboard-heading"
            title="Leaderboard"
            about={`${caption}. Best is the result as it was shared; Last 10 is the average of each player's last 10. Sort by any column.`}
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

          <ScoreChart results={results} scale={scale} />

          {roundsView && withRounds.length > 0 && (
            <RoundChart results={withRounds} view={roundsView} />
          )}

          <GameBadgesAndRecords game={game.id} />

          <LatestResults results={results} opens="player" />
        </>
      )}
    </>
  );
}
