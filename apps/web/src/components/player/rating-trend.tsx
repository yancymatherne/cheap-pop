"use client";

import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { formatDay, type Player } from "@cheap-pop/core";
import type { TrendWeek } from "@/lib/profile";
import { formatRating } from "@/lib/boards";
import { orDash } from "@/lib/format";
import { usePlayerShade } from "@/lib/use-player-shade";

const ratingOrDash = orDash(formatRating);

/** The axis names one week in this many. */
const TICK_EVERY = 4;

/**
 * A player's weekly Puzzler Rating beside the group's, each line named at its end, the group's
 * dashed, so neither relies on color. A week without results is a gap in the line. A table under it, for screen readers, has every number.
 */
export function RatingTrend({ trend, player }: { trend: readonly TrendWeek[]; player: Player }) {
  const color = usePlayerShade()(player.color);
  const lines = [
    { key: "player", name: player.name, color, dashed: false },
    { key: "group", name: "Group", color: "var(--muted-foreground)", dashed: true },
  ] as const;
  const latestWeek = trend.at(-1)?.week ?? "";
  // Each week's label for the tooltip and the table, with the year where the weeks cross into
  // a new one.
  const data = trend.map((week, index) => ({
    ...week,
    label: formatDay(week.week, latestWeek, trend[index - 1]?.week),
  }));
  const labels = new Map(data.map((week) => [week.week, week.label]));
  // The axis names every fourth week back from the latest, picked here and not by Recharts, so
  // the first one shown in a new year is sure to carry the year.
  const ticks = trend
    .filter((_, index) => (trend.length - 1 - index) % TICK_EVERY === 0)
    .map((week) => week.week);
  const tickLabels = new Map(
    ticks.map((week, index) => [week, formatDay(week, latestWeek, ticks[index - 1])]),
  );

  return (
    <>
      <div aria-hidden="true">
        <LineChart
          // The chart is hidden from screen readers (its numbers are in a table), so it takes no focus.
          accessibilityLayer={false}
          responsive
          data={data}
          style={{ width: "100%", height: 200 }}
          margin={{ top: 12, right: 56, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="week"
            ticks={ticks}
            interval={0}
            tickFormatter={(week: string) => tickLabels.get(week) ?? ""}
            tickLine={false}
            stroke="var(--border)"
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <YAxis
            width={32}
            domain={["auto", "auto"]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <Tooltip
            labelFormatter={(week) =>
              `Week of ${typeof week === "string" ? (labels.get(week) ?? "") : ""}`
            }
            formatter={(value) => ratingOrDash(Number(value))}
            contentStyle={TOOLTIP_STYLE}
          />
          {lines.map((line) => {
            const last = data.findLastIndex((week) => week[line.key] !== undefined);
            return (
              <Line
                key={line.key}
                dataKey={line.key}
                name={line.name}
                stroke={line.color}
                strokeWidth={2}
                strokeDasharray={line.dashed ? "4 4" : undefined}
                // A week without results breaks the line; dots keep a lone week visible.
                dot={{ r: 2, fill: line.color, strokeWidth: 0 }}
                isAnimationActive={false}
                // The line's name at its last point, in place of a legend.
                label={
                  <EndLabel at={last} name={line.name.split(" ")[0] ?? ""} color={line.color} />
                }
              />
            );
          })}
        </LineChart>
      </div>
      {/* In a box: a table keeps its content's width, so `sr-only` on it would widen the page. */}
      <div className="sr-only">
        <table>
          <caption>Weekly Puzzler Rating</caption>
          <thead>
            <tr>
              <th scope="col">Week of</th>
              <th scope="col">{player.name}</th>
              <th scope="col">Group</th>
            </tr>
          </thead>
          <tbody>
            {data.map((week) => (
              <tr key={week.week}>
                <th scope="row">{week.label}</th>
                <td>{ratingOrDash(week.player)}</td>
                <td>{ratingOrDash(week.group)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

/** Recharts fills in `x`, `y` and `index` for each point; the name goes at point `at`. */
function EndLabel({
  x,
  y,
  index,
  at,
  name,
  color,
}: {
  x?: number | string;
  y?: number | string;
  index?: number;
  at: number;
  name: string;
  color: string;
}) {
  if (index !== at) return null;
  return (
    <text x={Number(x) + 6} y={Number(y)} dy={4} fontSize={12} fill={color}>
      {name}
    </text>
  );
}
