"use client";

import { Temporal } from "@cheap-pop/core";
import {
  earliestDate,
  headToHead,
  inPeriod,
  periodEnd,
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
import { useReadySiteData, type SiteData } from "@/lib/site-data";
import { Notice, WhenReady } from "../data-view";
import { GroupActivity } from "./group-activity";
import { LatestBadges } from "../latest-badges";
import { PlayerName } from "../player-name";
import { TodayCard } from "./today-card";
import { Shell } from "../shell";
import { Section } from "../section";
import { PageHeader } from "../page-header";
import { PeriodChooser } from "../period-picker";
import { FeudLink } from "../feud/feud-link";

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
  /** The key of the day, week or month on show; the latest when absent, so it moves on with the data. */
  at?: string | undefined;
}

const DEFAULT_CHOICE: Choice = { period: "week", column: "rating", direction: "best" };

/**
 * Home, the Boards tab: the latest day and the newest badges, then the leaderboard by category
 * and period (research/03), head-to-head and the group's activity, which all follow the period
 * chosen on the leaderboard. The honors have their own tab, and each
 * game's and player's page has its latest results, so Home links to neither.
 * Everyone is ranked: there is no minimum to qualify (ADR-005).
 */
export function HomePage() {
  return (
    <Shell>
      <WhenReady>
        <HomeContent />
      </WhenReady>
    </Shell>
  );
}

function HomeContent() {
  const [choice, setChoice] = useSessionState("boards", DEFAULT_CHOICE);
  const { results, manifest, latest, players, awards } = useReadySiteData();
  const choose = (change: Partial<Choice>) => setChoice({ ...choice, ...change });
  const { period } = choice;
  const latestKey = periodKey(period, latest);
  const firstKey = periodKey(period, earliestDate(results));
  // A saved period the data doesn't reach, or of another length, falls back to the latest.
  const key =
    choice.at !== undefined &&
    periodKey(period, choice.at) === choice.at &&
    choice.at >= firstKey &&
    choice.at <= latestKey
      ? choice.at
      : latestKey;
  const end = periodEnd(period, key, latest);
  // The latest period is kept as no key, so it moves on as days pass.
  const show = (chosen: Period, at: string) =>
    choose({ period: chosen, at: at === periodKey(chosen, latest) ? undefined : at });
  // A saved category this build no longer has falls back to the first.
  const category = CATEGORIES.find((option) => option.id === choice.column) ?? CATEGORIES[0];
  const sort: Sort = { column: category.id, direction: choice.direction };
  const sortBy = (id: string) => choose(nextSort(sort, id));
  const inThisPeriod = inPeriod(results, period, key);
  const label = periodLabel(period, key, latest);
  const pairs = headToHead(inThisPeriod)
    .filter(leading)
    .toSorted((a, b) => played(b) - played(a));

  // Streaks run to the period's last day, so a past week's are as they stood then.
  const rows = boardRows(inThisPeriod, end);
  const placed = places(rows, category);
  const sorted = sortRows(rows, placed, sort.direction);
  // The day, week or month before, for each player's move; all time has none.
  const previous = previousPeriod(period, key);
  const rowsBefore =
    previous === undefined
      ? undefined
      : boardRows(inPeriod(results, period, previous), periodEnd(period, previous, latest));
  const before = rowsBefore && {
    rows: new Map(rowsBefore.map((row) => [row.player, row])),
    placed: places(rowsBefore, category),
  };

  return (
    <>
      <PageHeader
        title="Cheap Pop"
        titleClassName="md:sr-only"
        subtitle={`Updated ${updated(manifest.lastUpdated)}`}
      />

      <TodayCard results={results} date={latest} />

      {/* Above the leaderboard: everything from it down follows the period chosen there. */}
      <LatestBadges awards={awards} players={players} latest={latest} />

      <Section id="leaderboard-heading" title="Leaderboard">
        <PeriodChooser
          period={period}
          at={key}
          first={earliestDate(results)}
          latest={latest}
          onShow={show}
        />

        {/* The chips wrap, so every category shows even on a phone: a row that scrolled hid half of them. */}
        <fieldset className="flex flex-wrap gap-x-2 gap-y-4">
          <legend className="sr-only">Category</legend>
          {CATEGORIES.map((option) => (
            <Button
              key={option.id}
              size="sm"
              variant={option.id === category.id ? "default" : "outline"}
              aria-pressed={option.id === category.id}
              onClick={() => sortBy(option.id)}
              // Looks 28 px tall; taps land in 44, which the rows' 16 px gap keeps from overlapping.
              className="relative rounded-full after:absolute after:inset-x-0 after:-inset-y-2"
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

      <Section
        id="head-to-head-heading"
        title="Head-to-head"
        aside={label}
        about="Each puzzle two players both did in the leaderboard's period. More points wins. Tap a matchup for the whole feud."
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
                  <span className="sr-only">Feud</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((pair) => (
                <tr
                  key={`${pair.player}|${pair.opponent}`}
                  className="relative border-b last:border-0 has-[a.stretched:hover]:bg-muted/50"
                >
                  {/* The names are not links of their own: the whole row opens the feud. */}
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
                    <FeudPairLink
                      pair={pair}
                      players={players}
                      period={period}
                      at={key === latestKey ? undefined : key}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>

      <GroupActivity results={results} period={period} end={end} />
    </>
  );
}

/** A matchup's feud link, when both players are known. */
function FeudPairLink({
  pair,
  players,
  period,
  at,
}: {
  pair: Matchup;
  players: SiteData["players"];
  period: Period;
  /** The period's key, for one before the latest. */
  at: string | undefined;
}) {
  const one = players.get(pair.player);
  const other = players.get(pair.opponent);
  return one && other ? <FeudLink one={one} other={other} period={period} at={at} /> : null;
}
