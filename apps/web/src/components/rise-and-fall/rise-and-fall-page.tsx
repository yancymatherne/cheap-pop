"use client";

import { formatDay, formatMonth, PLAYER_PALETTE, Temporal, type IsoDate } from "@cheap-pop/core";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { gameHref, PAGES } from "@/lib/pages";
import { lifespans, monthlyResults, OTHER, type Lifespan } from "@/lib/rise-and-fall";
import { useReadySiteData } from "@/lib/site-data";
import { usePlayerShade } from "@/lib/use-player-shade";
import { CardLinks } from "../card/card-links";
import { Notice, WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { Section } from "../section";
import { Shell } from "../shell";

/** Other's color, the page's grey, in both themes. */
const OTHER_COLOR = "var(--muted-foreground)";

/** A month on the time axis, with its year on the first month and on each January. */
const monthLabel = (month: string, firstMonth: string | undefined) =>
  formatMonth(`${month}-01`, { year: month === firstMonth || month.endsWith("-01") });

/** Days from one date to another. */
const daysBetween = (from: IsoDate, to: IsoDate) =>
  Temporal.PlainDate.from(from).until(Temporal.PlainDate.from(to)).days;

/**
 * Rise and fall (the Trends mockup, without its rising and fading cards): how much each game is
 * played month by month, then when each game was first and last played.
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
  const shade = usePlayerShade();
  const chart = monthlyResults(results, latest);
  // The named games take the palette in order; every other game is Other's grey.
  const colorOf = (game: string) => {
    const index = chart.named.indexOf(game);
    const color = PLAYER_PALETTE[index]?.light;
    return color ? shade(color) : OTHER_COLOR;
  };

  return (
    <>
      <PageHeader
        title={PAGES.riseAndFall.title}
        subtitle="How much each game is played, and for how long."
      />
      {chart.months.length === 0 ? (
        <Notice title="No results yet">The charts fill in once results are posted.</Notice>
      ) : (
        <>
          <MonthChart chart={chart} colorOf={colorOf} />
          <Lifespans spans={lifespans(results)} latest={latest} colorOf={colorOf} />
        </>
      )}
    </>
  );
}

/**
 * Results a day in each month, stacked by game: the games with the most results in color, the
 * rest together as Other. The table under it says the same for screen readers.
 */
function MonthChart({
  chart,
  colorOf,
}: {
  chart: ReturnType<typeof monthlyResults>;
  colorOf: (game: string) => string;
}) {
  const { gameName } = useReadySiteData();
  const keys = chart.other ? [...chart.named, OTHER] : chart.named;
  const nameOf = (key: string) => (key === OTHER ? "Other" : gameName(key));
  const data = chart.months.map(({ month, perDay }) => ({ month, ...perDay }));
  const firstMonth = data[0]?.month;

  return (
    <Section
      id="month-chart-heading"
      title="Results a day"
      about="Each month's results by game, a day on average, so a month under way compares with a full one."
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
            dataKey="month"
            tickFormatter={(month: string) => monthLabel(month, firstMonth)}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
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
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {keys.map((key) => (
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
          <caption>Results a day, by month</caption>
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
            {chart.months.map(({ month, perDay }) => (
              <tr key={month}>
                <th scope="row">{monthLabel(month, firstMonth)}</th>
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
