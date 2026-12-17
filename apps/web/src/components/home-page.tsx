"use client";

import { useState } from "react";
import { Temporal } from "@cheap-pop/core";
import {
  headToHead,
  inPeriod,
  latestDate,
  periodKey,
  periodLabel,
  previousPeriod,
  type PairRecord,
  type Period,
} from "@cheap-pop/stats";
import { Button } from "@/components/ui/button";
import { CATEGORIES, boardRows, places } from "@/lib/boards";
import { useData } from "@/lib/data/use-data";
import { Notice, loadSiteData, pendingView } from "./data-view";
import { GroupActivity } from "./group-activity";
import { LatestResults } from "./latest-results";
import { PlayerName } from "./player-name";
import { TodayCard } from "./today-card";

const played = (pair: PairRecord) => pair.wins + pair.losses + pair.ties;

/** One side of each pair: whoever leads it, or on an even record the first by ID. */
const leading = (pair: PairRecord) =>
  pair.wins > pair.losses || (pair.wins === pair.losses && pair.player < pair.opponent);

/** When ingest last published, in the visitor's own time: "Tue, Dec 8, 8:02 AM PST". */
const updated = (instant: string) =>
  Temporal.Instant.from(instant)
    .toZonedDateTimeISO(Temporal.Now.timeZoneId())
    .toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });

const PERIODS: { period: Period; name: string }[] = [
  { period: "day", name: "Day" },
  { period: "week", name: "Week" },
  { period: "month", name: "Month" },
  { period: "all", name: "All" },
];

type Direction = "best" | "worst";

/** The board on show: period, category and order. Kept for the visit (the tab's session). */
interface Choice {
  period: Period;
  category: string;
  direction: Direction;
}

const CHOICE_KEY = "boards";
const DEFAULT_CHOICE: Choice = { period: "week", category: "rating", direction: "best" };

function savedChoice(): Choice {
  if (typeof sessionStorage === "undefined") return DEFAULT_CHOICE;
  try {
    return { ...DEFAULT_CHOICE, ...JSON.parse(sessionStorage.getItem(CHOICE_KEY) ?? "{}") };
  } catch {
    return DEFAULT_CHOICE;
  }
}

/**
 * Home, the Boards tab: the latest day, the leaderboard by category and period (research/03), the
 * newest results and head-to-head.
 * Everyone is ranked: there is no minimum to qualify (ADR-005).
 */
export function HomePage() {
  const [choice, setChoice] = useState(savedChoice);
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const choose = (change: Partial<Choice>) => {
    const next = { ...choice, ...change };
    sessionStorage.setItem(CHOICE_KEY, JSON.stringify(next));
    setChoice(next);
  };
  // A new category starts best first; the same one again turns the order around.
  const sortBy = (id: string) =>
    choose({
      category: id,
      direction: id === choice.category && choice.direction === "best" ? "worst" : "best",
    });

  const { period, direction } = choice;
  const category = CATEGORIES.find((option) => option.id === choice.category) ?? CATEGORIES[0]!;
  const { manifest } = state.data;
  const latest = latestDate(state.data.results);
  const results = inPeriod(state.data.results, period, latest);
  const label = periodLabel(period, periodKey(period, latest));
  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const pairs = headToHead(results)
    .filter(leading)
    .toSorted((a, b) => played(b) - played(a));

  const rows = boardRows(results, latest);
  const placed = places(rows, category);
  const sign = direction === "best" ? 1 : -1;
  const sorted = rows.toSorted(
    (a, b) =>
      sign * ((placed.get(a.player) ?? 0) - (placed.get(b.player) ?? 0)) || b.played - a.played,
  );
  // Places in the day, week or month before, for each player's move; all time has none.
  const before = previousPeriod(period, periodKey(period, latest));
  const placedBefore =
    before === undefined
      ? undefined
      : places(boardRows(inPeriod(state.data.results, period, before), latest), category);

  return (
    <Shell>
      <header>
        {/* The top bar names the site on wide screens. */}
        <h1 className="font-heading text-2xl font-bold tracking-tight md:sr-only">Cheap Pop</h1>
        <p className="text-sm text-muted-foreground">Updated {updated(manifest.lastUpdated)}</p>
      </header>

      <TodayCard
        results={state.data.results}
        date={latest}
        players={manifest.players.filter((player) => player.mergedInto === undefined)}
      />

      <section aria-labelledby="leaderboard-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="leaderboard-heading" className="text-lg font-semibold">
            Leaderboard
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {label}
          </p>
        </div>

        <fieldset className="grid grid-cols-4 rounded-lg bg-muted p-1">
          <legend className="sr-only">Period</legend>
          {PERIODS.map((option) => (
            <button
              key={option.period}
              type="button"
              aria-pressed={option.period === period}
              onClick={() => choose({ period: option.period })}
              className={`h-9 rounded-md text-sm ${option.period === period ? "bg-card font-semibold shadow-sm" : "text-muted-foreground"}`}
            >
              {option.name}
            </button>
          ))}
        </fieldset>

        <fieldset className="-mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <legend className="sr-only">Category</legend>
          {CATEGORIES.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={option.id === category.id ? "default" : "outline"}
              aria-pressed={option.id === category.id}
              onClick={() => choose({ category: option.id, direction: "best" })}
              className="shrink-0 rounded-full"
            >
              {option.name}
            </Button>
          ))}
        </fieldset>
        <p className="text-sm text-muted-foreground">{category.about}</p>

        {rows.length === 0 ? (
          <Notice title="No results">Nobody has a result in this period yet.</Notice>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="w-6 py-2 font-normal sm:w-8">
                  #
                </th>
                <th scope="col" className="w-full py-2 font-normal">
                  Player
                </th>
                {CATEGORIES.map((option) => {
                  const on = option.id === category.id;
                  return (
                    <th
                      key={option.id}
                      scope="col"
                      aria-sort={
                        on ? (direction === "best" ? "descending" : "ascending") : undefined
                      }
                      className={`py-2 pl-2 text-right font-normal sm:pl-3 ${on ? "" : "hidden sm:table-cell"}`}
                    >
                      <button
                        type="button"
                        onClick={() => sortBy(option.id)}
                        className={`inline-flex items-center gap-0.5 whitespace-nowrap hover:text-foreground ${on ? "font-semibold text-foreground" : ""}`}
                      >
                        {option.column}
                        {on && <span aria-hidden="true">{direction === "best" ? "▼" : "▲"}</span>}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.player} className="border-b last:border-0">
                  <td className="py-2 pr-2 whitespace-nowrap text-muted-foreground tabular-nums">
                    {placed.get(row.player)}
                    {placedBefore && (
                      <Move
                        now={placed.get(row.player) ?? 0}
                        before={placedBefore.get(row.player)}
                        period={period}
                      />
                    )}
                  </td>
                  <td className="w-full max-w-0 py-2 font-medium">
                    <PlayerName player={players.get(row.player)} />
                    <span className="ml-7 block text-xs font-normal text-muted-foreground sm:hidden">
                      {row.played} {row.played === 1 ? "result" : "results"}
                    </span>
                  </td>
                  {CATEGORIES.map((option) => {
                    const on = option.id === category.id;
                    return (
                      <td
                        key={option.id}
                        className={`py-2 pl-2 text-right tabular-nums sm:pl-3 ${on ? "font-semibold" : "hidden sm:table-cell"}`}
                      >
                        {option.format(option.of(row))}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <GroupActivity results={state.data.results} period={period} latest={latest} />

      <LatestResults
        results={state.data.results}
        players={players}
        games={new Map(manifest.games.map((game) => [game.id, game]))}
      />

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
  const last = { day: "the day before", week: "last week", month: "last month", all: "" }[period];
  if (before === undefined) return null;
  if (before === now) return <span className="sr-only">, same as {last}</span>;
  const up = before > now;
  // Blue up, orange down, never red and green (ADR-001): the arrow carries the meaning.
  const color = up ? "text-up" : "text-down";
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
    <main className="mx-auto flex w-full flex-1 max-w-2xl flex-col gap-6 p-4 sm:p-6">
      {children}
    </main>
  );
}
