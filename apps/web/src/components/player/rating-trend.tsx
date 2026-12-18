"use client";

import { useTheme } from "next-themes";
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { playerShades, type Player } from "@cheap-pop/core";
import { formatDay } from "@/lib/games";
import type { TrendWeek } from "@/lib/profile";

const oneDecimal = (value: number | undefined) => (value === undefined ? "–" : value.toFixed(1));

/**
 * A player's weekly Puzzler Rating beside the group's, each line named at its end, the group's
 * dashed, so neither relies on color. A week without results is a gap in the line. A table under it, for screen readers, has every number.
 */
export function RatingTrend({ trend, player }: { trend: readonly TrendWeek[]; player: Player }) {
  // Recharts draws with SVG attributes, so the player's shade is picked here, not in CSS.
  const dark = useTheme().resolvedTheme === "dark";
  const color = playerShades(player.color)[dark ? "dark" : "light"];
  const lines = [
    { key: "player", name: player.name, color, dashed: false },
    { key: "group", name: "Group", color: "var(--muted-foreground)", dashed: true },
  ] as const;
  const data = trend.map((week) => ({ ...week, label: formatDay(week.week) }));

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
            dataKey="label"
            tickLine={false}
            stroke="var(--border)"
            minTickGap={24}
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
            labelFormatter={(label) => `Week of ${typeof label === "string" ? label : ""}`}
            formatter={(value) => oneDecimal(Number(value))}
            contentStyle={{
              background: "var(--popover)",
              borderColor: "var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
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
      <table className="sr-only">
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
              <td>{oneDecimal(week.player)}</td>
              <td>{oneDecimal(week.group)}</td>
            </tr>
          ))}
        </tbody>
      </table>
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
