"use client";

import { formatDay, Temporal, type Result } from "@cheap-pop/core";
import { earliestDate } from "@cheap-pop/stats";
import { CartesianGrid, ComposedChart, Line, Scatter, XAxis, YAxis } from "recharts";
import { FORM_RESULTS, formLine } from "@/lib/form";
import type { Scale } from "@/lib/leaderboard";
import { scoreAxis } from "@/lib/score-axis";
import { useReadySiteData } from "@/lib/data/site-data";
import { usePlayerShade } from "@/lib/use-player-shade";
import { MarkerKey, OUTLINES, shapeAt, type Shape } from "../chart-markers";
import { PlayerName } from "../player-name";
import { Section } from "../section";

/** A dot's size, and the smaller size over {@link BUSY} results, so a busy game is not a smear. */
const DOT_SIZE = 3.75;
const BUSY_DOT_SIZE = 2.4;
const BUSY = 60;

/** One result as a dot: a solve filled, a fail hollow; faded behind its player's form line. */
function Dot({
  cx,
  cy,
  shape,
  color,
  size,
  faded,
  hollow,
}: {
  cx?: number;
  cy?: number;
  shape: Shape;
  color: string;
  size: number;
  faded: boolean;
  hollow: boolean;
}) {
  if (cx === undefined || cy === undefined) return <g />;
  const opacity = faded ? 0.3 : 0.9;
  return (
    <path
      d={OUTLINES[shape](size)}
      transform={`translate(${cx},${cy})`}
      fill={hollow ? "none" : color}
      fillOpacity={opacity}
      stroke={hollow ? color : "none"}
      strokeOpacity={opacity}
      strokeWidth={1.25}
    />
  );
}

/**
 * Every result of a game as a dot, by day and score, in each player's color and shape, and each
 * player's form as a line once they have 10 results, their dots faded behind it. Best is at the
 * top whichever way the game scores; points are on the right. A result with no score sits on a
 * row of its own below. The leaderboard's Last 10 column says the same as the lines in text, so
 * the chart is hidden from screen readers.
 */
export function ScoreChart({ results, scale }: { results: readonly Result[]; scale: Scale }) {
  const { manifest, latest } = useReadySiteData();
  const shade = usePlayerShade();
  const axis = scoreAxis(results, scale);
  if (!axis) return null;

  const { fail } = axis;
  const ticks = fail ? [...axis.ticks, fail] : axis.ticks;
  const allTicks = ticks.map((tick) => tick.value);
  const domain = [Math.min(...allTicks), Math.max(...allTicks)];
  const pointsAt = new Map(ticks.map((tick) => [tick.value, tick.points]));
  const label = (value: number) =>
    value === fail?.value ? "fail" : value.toLocaleString("en-US", { maximumFractionDigits: 1 });

  // The time axis counts days from the first result: Recharts needs numbers, Temporal does the dates.
  const start = Temporal.PlainDate.from(earliestDate(results));
  const dayNumber = (date: string) => start.until(Temporal.PlainDate.from(date)).days;
  const first = 0;
  const last = Math.max(...results.map((result) => dayNumber(result.date)));
  // Up to five dates, a week or more apart, so short spans don't crowd.
  const gaps = Math.max(1, Math.min(4, Math.floor((last - first) / 7)));
  const dayTicks = [
    ...new Set(
      Array.from({ length: gaps + 1 }, (_, i) => Math.round(first + ((last - first) * i) / gaps)),
    ),
  ];

  const size = results.length > BUSY ? BUSY_DOT_SIZE : DOT_SIZE;
  const series = manifest.players
    .map((player, place) => {
      const own = results.filter((result) => result.player === player.id);
      const dot = (result: Result) => ({
        day: dayNumber(result.date),
        value: scale.of(result) ?? fail?.value,
      });
      const form = formLine(own, scale);
      return {
        player,
        shape: shapeAt(place),
        color: shade(player.color),
        solved: own.filter((result) => result.solved).map(dot),
        failed: own.filter((result) => !result.solved).map(dot),
        form: form.map((point) => ({ day: dayNumber(point.date), value: point.value })),
        resultCount: own.length,
      };
    })
    .filter((line) => line.resultCount > 0)
    .toSorted(
      (a, b) => b.resultCount - a.resultCount || a.player.name.localeCompare(b.player.name),
    );

  const axisProps = {
    type: "number" as const,
    domain,
    ticks: allTicks,
    interval: 0 as const,
    reversed: scale.better === "lower",
    tickLine: false,
    axisLine: false,
    tick: { fill: "var(--muted-foreground)", fontSize: 11 },
  };

  return (
    <Section
      id="score-chart-heading"
      title="Score by day"
      about={`Every result, best at the top, points on the right. A line is a player's average over their last ${FORM_RESULTS} results.`}
    >
      <div aria-hidden="true">
        <div className="flex justify-between px-1 text-xs text-muted-foreground">
          <span>Score</span>
          <span>Points</span>
        </div>
        <ComposedChart
          // Hidden from screen readers (the Last 10 column has the numbers), so it takes no focus.
          accessibilityLayer={false}
          responsive
          style={{ width: "100%", height: 240 }}
          margin={{ top: 6, right: 0, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} yAxisId="score" syncWithTicks stroke="var(--border)" />
          {/* The points axis shares the score's scale. Recharts draws an axis only for a series,
              so it gets this one, drawn in nothing. */}
          <Line
            data={[
              { day: first, value: domain[0] },
              { day: last, value: domain[1] },
            ]}
            dataKey="value"
            yAxisId="points"
            stroke="none"
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
          <XAxis
            type="number"
            dataKey="day"
            domain={[first - 0.5, last + 0.5]}
            ticks={dayTicks}
            interval={0}
            tickFormatter={(day: number) => formatDay(start.add({ days: day }).toString(), latest)}
            tickLine={false}
            stroke="var(--border)"
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis yAxisId="score" width={40} tickFormatter={label} {...axisProps} />
          <YAxis
            yAxisId="points"
            orientation="right"
            width={44}
            tickFormatter={(tick: number) => pointsAt.get(tick) ?? ""}
            {...axisProps}
          />
          {series.flatMap((line) => {
            const faded = line.form.length > 0;
            const dots = (hollow: boolean) => (
              <Dot
                shape={line.shape}
                color={line.color}
                size={size}
                faded={faded}
                hollow={hollow}
              />
            );
            return [
              <Scatter
                key={`${line.player.id}-solved`}
                data={line.solved}
                dataKey="value"
                yAxisId="score"
                shape={dots(false)}
                isAnimationActive={false}
              />,
              <Scatter
                key={`${line.player.id}-failed`}
                data={line.failed}
                dataKey="value"
                yAxisId="score"
                shape={dots(true)}
                isAnimationActive={false}
              />,
            ];
          })}
          {series.map((line) => (
            <Line
              key={`${line.player.id}-form`}
              data={line.form}
              dataKey="value"
              yAxisId="score"
              stroke={line.color}
              strokeWidth={2.25}
              strokeLinejoin="round"
              dot={false}
              activeDot={false}
              isAnimationActive={false}
            />
          ))}
        </ComposedChart>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {series.map((line) => (
            <li key={line.player.id} className="flex items-center gap-1.5">
              <MarkerKey shape={line.shape} color={line.color} dashed={false} />
              {/* Not a link: the legend is inside the chart hidden from screen readers. */}
              <PlayerName player={line.player} link={false} />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
