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
import { useSiteData, type SiteData } from "@/lib/site-data";
import { Notice, pendingView } from "../data-view";
import { GroupActivity } from "./group-activity";
import { LatestResults } from "../latest-results";
import { LatestBadges } from "./latest-badges";
import { PlayerName } from "../player-name";
import { TodayCard } from "./today-card";
import { Shell } from "../shell";
import { Section } from "../section";
import { PageHeader } from "../page-header";
import { PeriodPicker } from "../period-picker";
import { RivalryLink } from "../rivalry/rivalry-link";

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
  const { results, manifest, latest, players, awards } = state.data;
  const inThisPeriod = inPeriod(results, period, latest);
  const key = periodKey(period, latest);
  const label = periodLabel(period, key, latest);
  const pairs = headToHead(inThisPeriod)
    .filter(leading)
    .toSorted((a, b) => played(b) - played(a));

  const rows = boardRows(inThisPeriod, latest);
  const placed = places(rows, category);
  const sorted = sortRows(rows, placed, sort.direction);
  // The day, week or month before, for each player's move; all time has none.
  const previous = previousPeriod(period, key);
  const rowsBefore =
    previous === undefined ? undefined : boardRows(inPeriod(results, period, previous), latest);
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

      <TodayCard results={results} date={latest} />

      <Section
        id="leaderboard-heading"
        title="Leaderboard"
        aside={<span aria-live="polite">{label}</span>}
      >
        <PeriodPicker period={period} onChoose={(chosen) => choose({ period: chosen })} />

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

      <LatestBadges awards={awards} players={players} latest={latest} />

      <Section
        id="head-to-head-heading"
        title="Head-to-head"
        aside={label}
        about="Each puzzle two players both did in the leaderboard's period. More points wins. Tap a matchup for the whole rivalry."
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
                <th scope="col" className="py-2 pl-3">
                  <span className="sr-only">Rivalry</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((pair) => (
                <tr
                  key={`${pair.player}|${pair.opponent}`}
                  className="relative border-b last:border-0 has-[a.stretched:hover]:bg-muted/50"
                >
                  {/* The names are not links of their own: the whole row opens the rivalry. */}
                  <td className="w-full max-w-0 py-2 font-medium">
                    <span className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <PlayerName player={players.get(pair.player)} link={false} />
                      <span className="hidden font-normal text-muted-foreground sm:inline">vs</span>
                      <span className="font-normal text-muted-foreground">
                        <PlayerName player={players.get(pair.opponent)} link={false} />
                      </span>
                    </span>
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold tabular-nums">{pair.wins}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.losses}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.ties}</td>
                  <td className="py-2 pl-3 text-right">
                    <RivalryPairLink pair={pair} players={players} period={period} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>

      <GroupActivity results={results} period={period} />

      <LatestResults results={results} />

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

/** A matchup's rivalry link, when both players are known. */
function RivalryPairLink({
  pair,
  players,
  period,
}: {
  pair: Matchup;
  players: SiteData["players"];
  period: Period;
}) {
  const one = players.get(pair.player);
  const other = players.get(pair.opponent);
  return one && other ? <RivalryLink one={one} other={other} period={period} /> : null;
}
