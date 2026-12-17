"use client";

import { useState } from "react";
import { cn } from "cn";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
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
import { Notice, loadSiteData, pendingView } from "./data-view";
import { LatestPuzzleCard } from "./latest-puzzle";
import { buttonVariants } from "./ui/button";
import { PlayerName } from "./player-name";
import { RoundChart } from "./round-chart";
import { RoundDetail } from "./round-detail";

const RECENT = 20;

/**
 * How a game's page ranks: on the game's own score (GeoSports out of 1,000, a Wordle's
 * guesses), in the game's own direction. A game this build does not know falls back to
 * points, 0 to 100.
 */
function scaleOf(id: string): { scale: Scale; caption: string } {
  const def = getGame(id);
  if (!def) return { scale: POINTS, caption: "Average points out of 100" };
  const { label, max } = def.score;
  return {
    scale: { of: (result) => def.score.of(result), better: def.better },
    caption:
      `Average ${label}${max === undefined ? "" : ` out of ${max.toLocaleString("en-US")}`}` +
      (def.better === "lower" ? ". Lower is better" : ""),
  };
}

/**
 * A basic page for any game: its leaderboard and latest results, straight from the
 * published data. Every new game is checked here; the full game screen grows from it.
 */
export function GamePage() {
  const id = useSearchParams().get("id") ?? "";
  const state = useData(loadSiteData);
  const [sort, setSort] = useState(() => savedSort(id));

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
  const { scale, caption } = scaleOf(game.id);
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
  // A new column starts best first; the same one again turns the order around.
  const sortBy = (column: Column["id"]) => {
    const next: Sort = {
      column,
      direction: column === sort.column && sort.direction === "best" ? "worst" : "best",
    };
    sessionStorage.setItem(`${SORT_KEY}:${id}`, JSON.stringify(next));
    setSort(next);
  };
  const latest = latestPuzzle(results);
  const first = results.reduce((min, result) => (result.date < min ? result.date : min), "9999");
  const dataEnds = latestDate(state.data.results);
  const recent = results.toReversed().slice(0, RECENT);
  // The result column is as wide as its longest entry, so the round detail beside it lines up.
  const rawWidth = `${Math.max(0, ...recent.map((result) => result.raw.length))}ch`;

  return (
    <Shell>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-3xl font-bold tracking-tight">{game.name}</h1>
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
        </div>
        <a
          href={game.url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ className: "shrink-0 rounded-full" })}
        >
          Play
          <ExternalLink aria-hidden="true" />
          <span className="sr-only"> {game.name} (opens in a new tab)</span>
        </a>
      </header>

      {results.length === 0 ? (
        <Notice title="No results yet">Nobody has posted a {game.name} result so far.</Notice>
      ) : (
        <>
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
                    <SortHeader key={column.id} column={column} sort={sort} onSort={sortBy} />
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
                          column.id === "best" && sort.column !== "best" && "hidden sm:table-cell",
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

          <section aria-labelledby="recent-heading">
            <h2 id="recent-heading" className="text-lg font-semibold">
              Recent results
            </h2>
            <ul className="mt-3 divide-y text-sm">
              {recent.map((result) => (
                <li
                  key={`${result.puzzle}|${result.player}`}
                  className="flex items-center gap-3 py-2"
                >
                  <span className="w-14 shrink-0 text-muted-foreground">
                    {formatDay(result.date)}
                  </span>
                  <span className="min-w-0 flex-1 font-medium">
                    <PlayerName player={players.get(result.player)} />
                  </span>
                  {/* Round detail, the first thing to go on a narrow screen. */}
                  <span className="hidden shrink-0 sm:inline" aria-hidden="true">
                    <RoundDetail rounds={result.rounds} />
                  </span>
                  <span
                    className="shrink-0 text-right whitespace-nowrap tabular-nums"
                    style={{ minWidth: rawWidth }}
                  >
                    {result.raw}
                  </span>
                </li>
              ))}
            </ul>
          </section>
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

interface Sort {
  column: Column["id"];
  direction: "best" | "worst";
}

const SORT_KEY = "game-sort";
const DEFAULT_SORT: Sort = { column: "average", direction: "best" };

/** The order a game's leaderboard was last left in, kept for the visit (the tab's session). */
function savedSort(id: string): Sort {
  if (typeof sessionStorage === "undefined") return DEFAULT_SORT;
  try {
    return { ...DEFAULT_SORT, ...JSON.parse(sessionStorage.getItem(`${SORT_KEY}:${id}`) ?? "{}") };
  } catch {
    return DEFAULT_SORT;
  }
}

/**
 * A column heading that sorts on click: ▼ best first, ▲ worst first, `aria-sort` for screen
 * readers. Best, the widest, gives way to names on a narrow screen unless it is the sort.
 */
function SortHeader({
  column,
  sort,
  onSort,
}: {
  column: Column;
  sort: Sort;
  onSort: (column: Column["id"]) => void;
}) {
  const on = column.id === sort.column;
  return (
    <th
      scope="col"
      aria-sort={on ? (sort.direction === "best" ? "descending" : "ascending") : undefined}
      className={cn(
        "py-2 pl-3 text-right font-normal",
        column.id === "best" && !on && "hidden sm:table-cell",
      )}
    >
      <button
        type="button"
        onClick={() => onSort(column.id)}
        className={cn(
          "inline-flex items-center gap-0.5 whitespace-nowrap hover:text-foreground",
          on && "font-semibold text-foreground",
        )}
      >
        {column.name}
        {on && <span aria-hidden="true">{sort.direction === "best" ? "▼" : "▲"}</span>}
      </button>
    </th>
  );
}
