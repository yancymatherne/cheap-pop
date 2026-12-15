"use client";

import { useState } from "react";
import Link from "next/link";
import type { Result } from "@cheap-pop/core";
import {
  coreMetrics,
  headToHead,
  inPeriod,
  latestDate,
  periodKey,
  periodLabel,
  previousPeriod,
  puzzlerRating,
  ranks,
  type PairRecord,
  type Period,
} from "@cheap-pop/stats";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data/use-data";
import { Notice, PlayerName, loadSiteData, pendingView } from "./data-view";

const played = (pair: PairRecord) => pair.wins + pair.losses + pair.ties;

/** One side of each pair: whoever leads it, or on an even record the first by ID. */
const leading = (pair: PairRecord) =>
  pair.wins > pair.losses || (pair.wins === pair.losses && pair.player < pair.opponent);

const percent = (rate: number) => `${Math.round(rate * 100)}%`;
const whole = (value: number) => Math.round(value).toLocaleString("en-US");
const oneDecimal = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
// Head-to-head wins are whole or end in a half: show the half only when there is one.
const halves = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** Each player's place by total points among the results, ties sharing a place. */
function placesByPoints(results: readonly Result[], latest: string): Map<string, number> {
  const rows = coreMetrics(results, latest);
  const places = ranks(rows.map((row) => row.totalPoints));
  return new Map(rows.map((row, index) => [row.player, places[index] ?? 0]));
}

const PERIODS: { period: Period; name: string }[] = [
  { period: "week", name: "Week" },
  { period: "month", name: "Month" },
  { period: "all", name: "All time" },
];

/**
 * The Overall page: how the group compares across every game, in the latest week, the
 * latest month or all time. Everyone is ranked: there is no minimum to qualify (ADR-005).
 */
export function OverallPage() {
  const [period, setPeriod] = useState<Period>("all");
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const { manifest } = state.data;
  const latest = latestDate(state.data.results);
  const results = inPeriod(state.data.results, period, latest);
  const label = periodLabel(period, periodKey(period, latest));
  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const pairs = headToHead(results)
    .filter(leading)
    .toSorted((a, b) => played(b) - played(a));
  const metrics = coreMetrics(results, latest).toSorted((a, b) => b.totalPoints - a.totalPoints);
  const places = ranks(metrics.map((row) => row.totalPoints));
  // Places in the week or month before, for each player's move; all time has none.
  const before = previousPeriod(period, periodKey(period, latest));
  const previousPlaces =
    before === undefined
      ? undefined
      : placesByPoints(inPeriod(state.data.results, period, before), latest);
  const ratings = new Map(
    [...Map.groupBy(results, (result) => result.player)].map(([player, own]) => [
      player,
      puzzlerRating(own)?.rating ?? 0,
    ]),
  );

  return (
    <Shell>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Overall</h1>
        <p className="text-sm text-muted-foreground">Everyone, across every game.</p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl font-semibold" aria-live="polite">
          {label}
        </p>
        <fieldset className="flex gap-2">
          <legend className="sr-only">Period</legend>
          {PERIODS.map((option) => (
            <Button
              key={option.period}
              size="sm"
              variant={option.period === period ? "default" : "outline"}
              aria-pressed={option.period === period}
              onClick={() => setPeriod(option.period)}
            >
              {option.name}
            </Button>
          ))}
        </fieldset>
      </div>

      <section aria-labelledby="players-heading">
        <h2 id="players-heading" className="text-lg font-semibold">
          Players
        </h2>
        <p className="text-sm text-muted-foreground">
          Every game, ranked by points. Points are each result&apos;s score out of the best
          possible, added up. The rating is passer rating for puzzles: solves, points per result and
          perfects push it up, and botches (a fail or under 40 points) pull it down; 158.3 is the
          best. Head-to-head is a win for every friend beaten on the same puzzle, half for a tie. A
          streak is days in a row with a result, still current if it reaches the latest day or the
          day before.
        </p>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="w-6 py-2 sm:w-8 font-normal">
                #
              </th>
              <th scope="col" className="w-full py-2 font-normal">
                Player
              </th>
              <th scope="col" className="py-2 pl-2 text-right sm:pl-3 font-normal">
                Played
              </th>
              <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                Days
              </th>
              <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                Solved
              </th>
              <th scope="col" className="py-2 pl-2 text-right sm:pl-3 font-normal">
                Points
              </th>
              <th scope="col" className="py-2 pl-2 text-right sm:pl-3 font-normal">
                Rating
              </th>
              <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                H2H
              </th>
              <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                Streak
              </th>
              <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                Longest
              </th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((row, index) => (
              <tr key={row.player} className="border-b last:border-0">
                <td className="py-2 pr-2 whitespace-nowrap text-muted-foreground tabular-nums">
                  {places[index]}
                  {previousPlaces && (
                    <Move
                      now={places[index] ?? 0}
                      before={previousPlaces.get(row.player)}
                      period={period}
                    />
                  )}
                </td>
                <td className="w-full max-w-0 py-2 font-medium">
                  <PlayerName player={players.get(row.player)} />
                </td>
                <td className="py-2 pl-2 text-right sm:pl-3 tabular-nums">{row.played}</td>
                <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">
                  {row.activeDays}
                </td>
                <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">
                  {percent(row.solveRate)}
                </td>
                <td className="py-2 pl-2 text-right sm:pl-3 font-semibold tabular-nums">
                  {whole(row.totalPoints)}
                </td>
                <td className="py-2 pl-2 text-right sm:pl-3 font-semibold tabular-nums">
                  {oneDecimal(ratings.get(row.player) ?? 0)}
                </td>
                <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">
                  {halves(row.headToHeadWins)}
                </td>
                <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">
                  {row.currentStreak}
                </td>
                <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">
                  {row.longestStreak}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="head-to-head-heading">
        <h2 id="head-to-head-heading" className="text-lg font-semibold">
          Head-to-head
        </h2>
        <p className="text-sm text-muted-foreground">
          Every time two players did the same puzzle. More points wins.
        </p>
        {pairs.length === 0 ? (
          <div className="mt-3">
            <Notice title="No matchups yet">No two players have done the same puzzle.</Notice>
          </div>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="w-full py-2 font-normal">
                  Players
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Won
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Lost
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Tied
                </th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((pair) => (
                <tr key={`${pair.player}|${pair.opponent}`} className="border-b last:border-0">
                  <td className="w-full max-w-0 py-2 font-medium">
                    <span className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <PlayerName player={players.get(pair.player)} />
                      <span className="hidden font-normal text-muted-foreground sm:inline">vs</span>
                      <span className="font-normal text-muted-foreground">
                        <PlayerName player={players.get(pair.opponent)} />
                      </span>
                    </span>
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold tabular-nums">{pair.wins}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.losses}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.ties}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </Shell>
  );
}

/**
 * A player's move since the period before: ▲2 up, ▼1 down; nothing if they held their place
 * or did not play then. Shown from the `sm` width up: on a phone it would squeeze the names.
 */
function Move({
  now,
  before,
  period,
}: {
  now: number;
  before: number | undefined;
  period: Period;
}) {
  const last = period === "week" ? "last week" : "last month";
  if (before === undefined) return null;
  if (before === now) return <span className="sr-only">, same as {last}</span>;
  const up = before > now;
  // Blue up, orange down, never red and green (ADR-001): the arrow carries the meaning.
  const color = up ? "text-sky-600 dark:text-sky-400" : "text-orange-600 dark:text-orange-400";
  return (
    <span className={`ml-1 hidden text-xs sm:inline ${color}`}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      {Math.abs(before - now)}
      <span className="sr-only">
        , {up ? "up" : "down"} from {last}
      </span>
    </span>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-6 p-4 sm:p-6">
      <nav className="text-sm">
        <Link href="/" className="text-muted-foreground underline-offset-2 hover:underline">
          ← All games
        </Link>
      </nav>
      {children}
    </main>
  );
}
