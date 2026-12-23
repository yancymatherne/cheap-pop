"use client";

import { formatDay, formatMonth, Temporal, type IsoDate } from "@cheap-pop/core";
import Link from "next/link";
import { periodLabel } from "@cheap-pop/stats";
import { useTheme } from "next-themes";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { gameHref, PAGES } from "@/lib/pages";
import { lifespans, OTHER, weeklyResults, type Lifespan } from "@/lib/rise-and-fall";
import { useReadySiteData } from "@/lib/site-data";
import { CardLinks } from "../card/card-links";
import { Notice, WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { Section } from "../section";
import { Shell } from "../shell";

/**
 * The named games' colors, this page's own: eight, where the players' palette has six. Each
 * theme's set is checked for color-blind readers band against neighboring band, in this order;
 * across the whole set no eight colors can be, so the legend lists the games in the stack's
 * order and a table gives the numbers.
 */
const GAME_COLORS = {
  light: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"],
  dark: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"],
} as const;

/** Other's color, the page's grey, in both themes. */
const OTHER_COLOR = "var(--muted-foreground)";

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
  // Recharts draws with SVG attributes, so the colors follow the theme here, not through CSS.
  const colors = GAME_COLORS[useTheme().resolvedTheme === "dark" ? "dark" : "light"];
  const chart = weeklyResults(results, latest);
  // The named games take the colors in order; every other game is Other's grey.
  const colorOf = (game: string) => colors[chart.named.indexOf(game)] ?? OTHER_COLOR;

  return (
    <>
      <PageHeader
        title={PAGES.riseAndFall.title}
        subtitle="How much each game is played, and for how long."
      />
      {chart.weeks.length === 0 ? (
        <Notice title="No results yet">The charts fill in once results are posted.</Notice>
      ) : (
        <>
          <WeekChart chart={chart} colorOf={colorOf} />
          <Lifespans spans={lifespans(results)} latest={latest} colorOf={colorOf} />
        </>
      )}
    </>
  );
}

/**
 * Results a day in each week, stacked by game: the games with the most results in color, the
 * rest together as Other. The axis names each month at its first week. The table under it says
 * the same for screen readers.
 */
function WeekChart({
  chart,
  colorOf,
}: {
  chart: ReturnType<typeof weeklyResults>;
  colorOf: (game: string) => string;
}) {
  const { gameName, latest } = useReadySiteData();
  const keys = chart.other ? [...chart.named, OTHER] : chart.named;
  const nameOf = (key: string) => (key === OTHER ? "Other" : gameName(key));
  const data = chart.weeks.map(({ week, perDay }) => ({ week, ...perDay }));
  // A tick at the first week shown and at each week that starts a month.
  const ticks = data
    .map((row) => row.week)
    .filter(
      (week, index, weeks) =>
        index === 0 || monthOf(week).slice(0, 7) !== monthOf(weeks[index - 1] ?? week).slice(0, 7),
    );

  return (
    <Section
      id="week-chart-heading"
      title="Results a day"
      about="The average day's results in each week, by game, so a week under way compares with a full one."
      boxed
    >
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
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          {keys.map((key) => (
            <Area
              key={key}
              dataKey={key}
              stackId="games"
              type="monotone"
              stroke="var(--card)"
              strokeWidth={1}
              fill={colorOf(key)}
              fillOpacity={key === OTHER ? 0.45 : 0.9}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
        {/* Top band first, so a game is found by its place as well as its color. */}
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {keys.toReversed().map((key) => (
            <li key={key} className="flex items-center gap-1.5">
              <span
                className="size-3 rounded-sm"
                style={{ background: colorOf(key), opacity: key === OTHER ? 0.45 : 1 }}
              />
              {nameOf(key)}
            </li>
          ))}
        </ul>
      </div>
      {/* In a box of its own: a table keeps its width under sr-only, and would widen the page. */}
      <div className="sr-only">
        <table>
          <caption>Results a day, by week</caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              {keys.map((key) => (
                <th key={key} scope="col">
                  {nameOf(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chart.weeks.map(({ week, perDay }) => (
              <tr key={week}>
                <th scope="row">{periodLabel("week", week, latest)}</th>
                {keys.map((key) => (
                  <td key={key}>{(perDay[key] ?? 0).toFixed(1)}</td>
                ))}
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
 * earliest start first. Each name opens the game's page.
 */
function Lifespans({
  spans,
  latest,
  colorOf,
}: {
  spans: Lifespan[];
  latest: IsoDate;
  colorOf: (game: string) => string;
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
                className="absolute inset-y-0 min-w-3 rounded-full"
                style={{
                  // A one-day span is a dot as wide as the track is tall; at the latest day it ends at the track's end.
                  left: `min(${at(first)}%, calc(100% - 0.75rem))`,
                  width: `${at(last) - at(first)}%`,
                  background: colorOf(game),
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
