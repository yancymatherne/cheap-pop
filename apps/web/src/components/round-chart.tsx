"use client";

import { Users } from "lucide-react";
import { useTheme } from "next-themes";
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { playerShades, type Player, type Result } from "@cheap-pop/core";
import type { RoundsView } from "@cheap-pop/games";
import { roundAverages } from "@/lib/rounds";
import { PlayerName } from "./player-name";

const GROUP = "group";
const whole = (value: number | undefined) => (value === undefined ? "–" : Math.round(value));

/**
 * A game's round measure at each round position: one line per player in their color, the group
 * dashed. The table under it has every number as text, so the chart itself is hidden from
 * screen readers.
 */
export function RoundChart({
  results,
  view,
  players,
}: {
  results: readonly Result[];
  view: RoundsView;
  players: readonly Player[];
}) {
  // Recharts draws with SVG attributes, so the player's shade is picked here, not in CSS.
  const dark = useTheme().resolvedTheme === "dark";
  const seriesOf = (
    key: string,
    player: Player | undefined,
    theirs: readonly Result[],
    color: string,
  ) => ({
    key,
    player,
    results: theirs,
    color,
    averages: roundAverages(theirs, view),
  });
  const series = [
    seriesOf(GROUP, undefined, results, "var(--muted-foreground)"),
    ...players.map((player) =>
      seriesOf(
        player.id,
        player,
        results.filter((result) => result.player === player.id),
        playerShades(player.color)[dark ? "dark" : "light"],
      ),
    ),
  ];

  const positions = series[0]?.averages.map((_, index) => index + 1) ?? [];
  const data = positions.map((position) =>
    Object.fromEntries([
      ["position", position],
      ...series.map((line) => [line.key, line.averages[position - 1]]),
    ]),
  );
  const lowest = Math.min(
    ...series.flatMap((line) => line.averages.filter((value) => value !== undefined)),
  );
  // Gridlines on round numbers, from the tens below the lowest average up to 100.
  const floor = Math.floor(lowest / 10) * 10;
  const step = 100 - floor > 50 ? 20 : 10;
  const ticks = Array.from(
    { length: Math.ceil((100 - floor) / step) + 1 },
    (_, i) => 100 - i * step,
  );
  const name = view.name.toLowerCase();

  return (
    <section aria-labelledby="rounds-heading">
      <h2 id="rounds-heading" className="text-lg font-semibold">
        {view.name} by {name}
      </h2>
      <p className="text-sm text-muted-foreground">{view.measure}, all time.</p>

      <div aria-hidden="true" className="mt-3">
        <LineChart
          responsive
          data={data}
          style={{ width: "100%", height: 220 }}
          margin={{ top: 12, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="position"
            padding={{ left: 16, right: 16 }}
            tickLine={false}
            stroke="var(--border)"
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <YAxis
            width={32}
            domain={[ticks.at(-1) ?? 0, 100]}
            ticks={ticks}
            interval={0}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <Tooltip
            labelFormatter={(position) => `${view.name} ${Number(position)}`}
            formatter={(value) => whole(Number(value))}
            contentStyle={{
              background: "var(--popover)",
              borderColor: "var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
          />
          {series.map((line) => (
            <Line
              key={line.key}
              dataKey={line.key}
              name={line.player?.name ?? "Group"}
              stroke={line.color}
              strokeWidth={2}
              strokeDasharray={line.player ? undefined : "4 4"}
              dot={{ r: 2.5, fill: line.color }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead className="text-muted-foreground">
            <tr>
              <th scope="col" className="sticky left-0 bg-background py-1 text-left font-normal">
                {view.name}
              </th>
              {positions.map((position) => (
                <th key={position} scope="col" className="py-1 pl-3 text-right font-normal">
                  {position}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y">
            {series.map((line) => (
              <tr key={line.key}>
                <th
                  scope="row"
                  className="sticky left-0 max-w-32 bg-background py-1.5 pr-2 text-left font-normal"
                >
                  {line.player ? (
                    <PlayerName player={line.player} />
                  ) : (
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-muted"
                      >
                        <Users className="size-3 text-muted-foreground" />
                      </span>
                      Group
                    </span>
                  )}
                  <span className="block text-xs text-muted-foreground">
                    {line.results.length} {line.results.length === 1 ? "result" : "results"}
                  </span>
                </th>
                {positions.map((position) => (
                  <td key={position} className="py-1.5 pl-3 text-right">
                    {whole(line.averages[position - 1])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
