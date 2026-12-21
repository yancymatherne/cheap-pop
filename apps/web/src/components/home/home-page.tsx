"use client";

import { cn } from "cn";
import { Temporal } from "@cheap-pop/core";
import Link from "next/link";
import {
  headToHead,
  inPeriod,
  periodKey,
  periodLabel,
  previousPeriod,
  type Matchup,
  type Period,
} from "@cheap-pop/stats";
import { Button } from "@/components/ui/button";
import { CATEGORIES, boardRows, places, sortRows } from "@/lib/boards";
import { Leaderboard } from "./leaderboard";
import { useSessionState } from "@/lib/session-state";
import { nextSort, type Sort } from "@/lib/sort";
import { useSiteData } from "@/lib/site-data";
import { Notice, pendingView } from "../data-view";
import { GroupActivity } from "./group-activity";
import { LatestResults } from "../latest-results";
import { LatestBadges } from "./latest-badges";
import { PlayerName } from "../player-name";
import { TodayCard } from "./today-card";
import { Shell } from "../shell";
import { Section } from "../section";
import { PageHeader } from "../page-header";

const played = (pair: Matchup) => pair.wins + pair.losses + pair.ties;

/** One side of each pair: whoever leads it, or on an even record the first by ID. */
const leading = (pair: Matchup) =>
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

/**
 * The board on show: its period, and the category it is sorted on and which way. Kept for the
 * visit (the tab's session).
 */
interface Choice extends Sort {
  period: Period;
}

const DEFAULT_CHOICE: Choice = { period: "week", column: "rating", direction: "best" };

/**
 * Home, the Boards tab: the latest day, the leaderboard by category and period (research/03), the
 * newest results and head-to-head.
 * Everyone is ranked: there is no minimum to qualify (ADR-005).
 */
export function HomePage() {
  const [choice, setChoice] = useSessionState("boards", DEFAULT_CHOICE);
  const state = useSiteData();
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const choose = (change: Partial<Choice>) => setChoice({ ...choice, ...change });
  const { period } = choice;
  // A saved category this build no longer has falls back to the first.
  const category = CATEGORIES.find((option) => option.id === choice.column) ?? CATEGORIES[0]!;
  const sort: Sort = { column: category.id, direction: choice.direction };
  const sortBy = (id: string) => choose(nextSort(sort, id));
  const { manifest, latest } = state.data;
  const results = inPeriod(state.data.results, period, latest);
  const key = periodKey(period, latest);
  const label = periodLabel(period, key, latest);
  const { players } = state.data;
  const pairs = headToHead(results)
    .filter(leading)
    .toSorted((a, b) => played(b) - played(a));

  const rows = boardRows(results, latest);
  const placed = places(rows, category);
  const sorted = sortRows(rows, placed, sort.direction);
  // The day, week or month before, for each player's move; all time has none.
  const previous = previousPeriod(period, key);
  const rowsBefore =
    previous === undefined
      ? undefined
      : boardRows(inPeriod(state.data.results, period, previous), latest);
  const before = rowsBefore && {
    rows: new Map(rowsBefore.map((row) => [row.player, row])),
    placed: places(rowsBefore, category),
  };

  return (
    <Shell>
      <PageHeader
        title="Cheap Pop"
        titleClassName="md:sr-only"
        subtitle={`Updated ${updated(manifest.lastUpdated)}`}
      />

      <TodayCard results={state.data.results} date={latest} />

      <Section
        id="leaderboard-heading"
        title="Leaderboard"
        aside={<span aria-live="polite">{label}</span>}
      >
        <fieldset className="grid grid-cols-4 rounded-lg bg-muted p-1">
          <legend className="sr-only">Period</legend>
          {PERIODS.map((option) => (
            <button
              key={option.period}
              type="button"
              aria-pressed={option.period === period}
              onClick={() => choose({ period: option.period })}
              className={cn(
                "h-9 rounded-md text-sm",
                option.period === period
                  ? "bg-card font-semibold shadow-sm"
                  : "text-muted-foreground",
              )}
            >
              {option.name}
            </button>
          ))}
        </fieldset>

        {/* On phones the chips scroll sideways with no scrollbar: the chip cut off at the edge shows there is more. */}
        <fieldset
          className={cn(
            "-mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 [scrollbar-width:none]",
            // Room for the chips' taller tap areas, which the scrolling row would clip.
            "-my-2.5 py-2.5",
            "sm:mx-0 sm:flex-wrap sm:px-0",
          )}
        >
          <legend className="sr-only">Category</legend>
          {CATEGORIES.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={option.id === category.id ? "default" : "outline"}
              aria-pressed={option.id === category.id}
              onClick={() => sortBy(option.id)}
              // Looks 28 px tall; taps land in 44.
              className="relative shrink-0 rounded-full after:absolute after:inset-x-0 after:-inset-y-2.5"
            >
              {option.name}
              {/* Tapping the chosen chip again turns the order around, as its column heading does. */}
              {option.id === category.id && (
                <>
                  <span aria-hidden="true">{sort.direction === "best" ? "▼" : "▲"}</span>
                  <span className="sr-only">, {sort.direction} first</span>
                </>
              )}
            </Button>
          ))}
        </fieldset>
        <p className="text-sm text-muted-foreground">{category.about}</p>

        {rows.length === 0 ? (
          <Notice title="No results">Nobody has a result in this period yet.</Notice>
        ) : (
          <Leaderboard
            rows={sorted}
            placed={placed}
            before={before}
            category={category}
            sort={sort}
            onSort={sortBy}
            period={period}
          />
        )}
      </Section>

      <LatestBadges awards={state.data.awards} players={state.data.players} latest={latest} />

      <Section
        id="head-to-head-heading"
        title="Head-to-head"
        aside={label}
        about="Each puzzle two players both did in the leaderboard's period. More points wins."
      >
        {pairs.length === 0 ? (
          <Notice title="No matchups yet">No two players have done the same puzzle.</Notice>
        ) : (
          <table className="w-full text-sm">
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
      </Section>

      <GroupActivity results={state.data.results} period={period} />

      <LatestResults results={state.data.results} />

      <Link
        href="/belt"
        className="flex items-center justify-between rounded-2xl border bg-card px-4 py-3 text-sm font-medium hover:bg-muted/50"
      >
        Title belt
        <span className="text-muted-foreground">Champion and title history →</span>
      </Link>

      <Link
        href="/hall-of-fame"
        className="flex items-center justify-between rounded-2xl border bg-card px-4 py-3 text-sm font-medium hover:bg-muted/50"
      >
        Hall of fame
        <span className="text-muted-foreground">All-time records →</span>
      </Link>
    </Shell>
  );
}
