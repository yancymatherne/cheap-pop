"use client";

import { formatDay, formatMonth, Temporal, type GameId, type IsoDate } from "@cheap-pop/core";
import { periodLabel } from "@cheap-pop/stats";
import { cn } from "cn";
import Link from "next/link";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { oneDecimal } from "@/lib/format";
import { gameHref, PAGES } from "@/lib/pages";
import { lifespans, weeklyResults, type Lifespan, type WeekRates } from "@/lib/rise-and-fall";
import { useReadySiteData } from "@/lib/site-data";
import { CardLinks } from "../card/card-links";
import { Notice, WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { SelectBox } from "../select-box";
import { Section } from "../section";
import { Shell } from "../shell";

/** The chart's choice that shows every game's results together: no game has it as its id. */
const ALL_GAMES = "all";

/** What the chart shows: a game, by its id, or {@link ALL_GAMES}. */
type Shown = GameId;

/** The month a week counts in: its Thursday's, so a week is in the month with most of its days. */
const monthOf = (week: IsoDate) => Temporal.PlainDate.from(week).add({ days: 3 }).toString();

/** A week on the time axis, by its month: the year shows on the first and on each January. */
const monthLabel = (week: IsoDate, first: boolean) => {
  const month = monthOf(week);
  return formatMonth(month, { year: first || month.slice(5, 7) === "01" });
};

/** Days from one date to another. */
const daysBetween = (from: IsoDate, to: IsoDate) =>
  Temporal.PlainDate.from(from).until(Temporal.PlainDate.from(to)).days;

/**
 * Rise and fall (the Trends mockup, without its rising and fading cards): how much each game is
 * played week by week, then when each game was first and last played.
 */
export function RiseAndFallPage() {
  return (
    <Shell>
      <CardLinks />
      <WhenReady>
        <RiseAndFallContent />
      </WhenReady>
    </Shell>
  );
}

function RiseAndFallContent() {
  const { results, latest } = useReadySiteData();
  const [shown, setShown] = useState<Shown>(ALL_GAMES);
  const weeks = weeklyResults(results, latest);

  return (
    <>
      <PageHeader
        title={PAGES.riseAndFall.title}
        subtitle="How much each game is played, and for how long."
      />
      {weeks.length === 0 ? (
        <Notice title="No results yet">The charts fill in once results are posted.</Notice>
      ) : (
        <>
          <WeekChart weeks={weeks} shown={shown} onShow={setShown} />
          <Lifespans spans={lifespans(results)} latest={latest} shown={shown} />
        </>
      )}
    </>
  );
}

/**
 * Results a day in each week, for all games or the one chosen. Every game is on one scale, up to a
 * result a day from every player, so games compare with each other; all games have their own. The axis
 * names each month at its first week. The table under it says the same for screen readers.
 */
function WeekChart({
  weeks,
  shown,
  onShow,
}: {
  weeks: WeekRates[];
  shown: Shown;
  onShow: (shown: Shown) => void;
}) {
  const { games, gameName, latest, players } = useReadySiteData();
  const rateOf = (week: WeekRates) =>
    shown === ALL_GAMES ? week.total : (week.byGame[shown] ?? 0);
  const data = weeks.map((week) => ({ week: week.week, perDay: rateOf(week) }));
  // Two scales, each fixed. A game's tops out at one result a day from every player, so games
  // compare with each other on axes that stay put as the choice moves between them. All games'
  // goes to their busiest week, rounded up to a multiple of 4 for a round top tick.
  const top =
    shown === ALL_GAMES
      ? Math.ceil(Math.max(...weeks.map((week) => week.total)) / 4) * 4
      : players.size;
  // A tick at the first week shown and at each week that starts a month.
  const ticks = weeks
    .map((week) => week.week)
    .filter(
      (week, index, all) =>
        index === 0 || monthOf(week).slice(0, 7) !== monthOf(all[index - 1] ?? week).slice(0, 7),
    );
  const options = [
    { value: ALL_GAMES, label: "All games" },
    ...[...games.values()]
      .map((game) => ({ value: game.id, label: game.name }))
      .toSorted((a, b) => a.label.localeCompare(b.label)),
  ];
  const shownName = shown === ALL_GAMES ? "All games" : gameName(shown);

  return (
    <Section
      id="week-chart-heading"
      title="Results a day"
      about="The average day's results in each week, so a week under way compares with a full one."
      boxed
    >
      <SelectBox label="Game" value={shown} options={options} onChoose={onShow} />
      <div aria-hidden="true">
        <AreaChart
          accessibilityLayer={false}
          responsive
          data={data}
          style={{ width: "100%", height: 220 }}
          margin={{ top: 6, right: 4, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="week"
            ticks={ticks}
            interval={0}
            tickFormatter={(week: string) => monthLabel(week, week === ticks[0])}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis
            width={32}
            domain={[0, top]}
            // A game's scale is short, so a tick at every result a day; all games' get five.
            ticks={shown === ALL_GAMES ? undefined : Array.from({ length: top + 1 }, (_, n) => n)}
            tickCount={5}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <Tooltip
            labelFormatter={(week) =>
              typeof week === "string" ? periodLabel("week", week, latest) : ""
            }
            formatter={(value) => [`${oneDecimal(Number(value))} a day`, shownName]}
            separator=": "
            contentStyle={TOOLTIP_STYLE}
            cursor={{ stroke: "var(--border)" }}
          />
          <Area
            dataKey="perDay"
            type="monotone"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="var(--primary)"
            fillOpacity={0.12}
            isAnimationActive={false}
          />
        </AreaChart>
      </div>
      {/* In a box of its own: a table keeps its width under sr-only, and would widen the page. */}
      <div className="sr-only">
        <table>
          <caption>{shownName}: results a day, by week</caption>
          <thead>
            <tr>
              <th scope="col">Week</th>
              <th scope="col">Results a day</th>
            </tr>
          </thead>
          <tbody>
            {data.map(({ week, perDay }) => (
              <tr key={week}>
                <th scope="row">{periodLabel("week", week, latest)}</th>
                <td>{oneDecimal(perDay)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

/**
 * Each game's first to last result, on one time line from the first result to the latest day, the
 * earliest start first, the game the chart shows standing out. Each name opens the game's page.
 */
function Lifespans({
  spans,
  latest,
  shown,
}: {
  spans: Lifespan[];
  latest: IsoDate;
  /** The game the chart shows, whose bar stands out. */
  shown: Shown;
}) {
  const { gameName } = useReadySiteData();
  const start = spans[0]?.first ?? latest;
  const length = Math.max(1, daysBetween(start, latest));
  const at = (date: IsoDate) => (daysBetween(start, date) / length) * 100;

  return (
    <Section
      id="lifespans-heading"
      title="Lifespans"
      about="First to last result in the chat."
      boxed
    >
      <ul className="flex flex-col gap-2">
        {spans.map(({ game, first, last }) => (
          <li key={game} className="grid grid-cols-[8rem_1fr] items-center gap-3 text-sm">
            <Link href={gameHref(game)} className="truncate font-medium hover:underline">
              {gameName(game)}
            </Link>
            <div className="relative h-3 rounded-full bg-muted">
              <div
                className={cn(
                  "absolute inset-y-0 min-w-3 rounded-full",
                  game === shown ? "bg-primary" : "bg-muted-foreground",
                )}
                style={{
                  // A one-day span is a dot as wide as the track is tall; at the latest day it ends at the track's end.
                  left: `min(${at(first)}%, calc(100% - 0.75rem))`,
                  width: `${at(last) - at(first)}%`,
                }}
              />
              <span className="sr-only">
                {first === last
                  ? `Played on ${formatDay(first, latest)}`
                  : `${formatDay(first, latest)} to ${formatDay(last, latest)}`}
              </span>
            </div>
          </li>
        ))}
      </ul>
      <div
        aria-hidden="true"
        className="grid grid-cols-[8rem_1fr] gap-3 pt-1 text-xs text-muted-foreground"
      >
        <span />
        <span className="flex justify-between">
          <span>{formatMonth(start, { year: true })}</span>
          <span>{formatDay(latest, latest)}</span>
        </span>
      </div>
    </Section>
  );
}
