"use client";

import { Users } from "lucide-react";
import { useTheme } from "next-themes";
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { count, playerShades, type Player, type Result } from "@cheap-pop/core";
import type { RoundsView } from "@cheap-pop/games";
import { roundAverages } from "@/lib/rounds";
import { PlayerName } from "../player-name";
import { Section } from "../section";

const GROUP = "group";
const whole = (value: number | undefined) => (value === undefined ? "–" : Math.round(value));

/**
 * Each player's line gets its own marker as well as its color, so the lines tell apart without
 * color (ADR-001); the same shape stands beside their name in the table.
 */
const SHAPES = ["circle", "square", "triangle", "diamond", "triangle-down", "cross"] as const;
type Shape = (typeof SHAPES)[number];

const p = (points: number[][]) => `M${points.map(([x, y]) => `${x},${y}`).join("L")}Z`;

/** Each marker's outline around (0, 0), `r` from the centre. */
const OUTLINES: Record<Shape, (r: number) => string> = {
  circle: (r) => `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`,
  square: (r) => {
    const h = r * 0.85;
    return p([
      [-h, -h],
      [h, -h],
      [h, h],
      [-h, h],
    ]);
  },
  triangle: (r) =>
    p([
      [0, -r * 1.15],
      [r * 1.15, r * 0.92],
      [-r * 1.15, r * 0.92],
    ]),
  "triangle-down": (r) =>
    p([
      [0, r * 1.15],
      [r * 1.15, -r * 0.92],
      [-r * 1.15, -r * 0.92],
    ]),
  diamond: (r) =>
    p([
      [0, -r * 1.15],
      [r * 1.15, 0],
      [0, r * 1.15],
      [-r * 1.15, 0],
    ]),
  cross: (r) => {
    const c = r / 3;
    return p([
      [-c, -r],
      [c, -r],
      [c, -c],
      [r, -c],
      [r, c],
      [c, c],
      [c, r],
      [-c, r],
      [-c, c],
      [-r, c],
      [-r, -c],
      [-c, -c],
    ]);
  },
};

/** A line's marker at a point: Recharts clones it for each dot with `cx` and `cy`. */
function Marker({
  cx,
  cy,
  shape,
  color,
}: {
  cx?: number;
  cy?: number;
  shape: Shape;
  color: string;
}) {
  if (cx === undefined || cy === undefined) return null;
  return <path d={OUTLINES[shape](3.5)} transform={`translate(${cx},${cy})`} fill={color} />;
}

/** The marker beside a name in the table, standing in for a legend; the group's is dashed. */
function MarkerKey({ shape, color, dashed }: { shape: Shape; color: string; dashed: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="-6 -6 12 12" className="size-3 shrink-0">
      {dashed ? (
        <path d="M-6,0H6" stroke={color} strokeWidth={2} strokeDasharray="3 2" />
      ) : (
        <path d={OUTLINES[shape](4.5)} fill={color} />
      )}
    </svg>
  );
}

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
  /** Every published player, in their published order. */
  players: readonly Player[];
}) {
  // Recharts draws with SVG attributes, so the player's shade is picked here, not in CSS.
  const dark = useTheme().resolvedTheme === "dark";
  const seriesOf = (
    key: string,
    player: Player | undefined,
    theirs: readonly Result[],
    color: string,
    shape: Shape,
  ) => ({
    key,
    player,
    results: theirs,
    color,
    shape,
    averages: roundAverages(theirs, view),
  });
  const series = [
    seriesOf(GROUP, undefined, results, "var(--muted-foreground)", "circle"),
    // Everyone with rounds, by name; each keeps the shape of their place in the published list,
    // the order their colors come in, so a player's shape is the same in every game.
    ...players
      .map((player, place) => ({ player, shape: SHAPES[place % SHAPES.length] ?? "circle" }))
      .filter(({ player }) => results.some((result) => result.player === player.id))
      .toSorted((a, b) => a.player.name.localeCompare(b.player.name))
      .map(({ player, shape }) =>
        seriesOf(
          player.id,
          player,
          results.filter((result) => result.player === player.id),
          playerShades(player.color)[dark ? "dark" : "light"],
          shape,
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
    <Section
      id="rounds-heading"
      title={`${view.name} by ${name}`}
      about={`${view.measure}, all time.`}
    >
      <div aria-hidden="true">
        <LineChart
          // The chart is hidden from screen readers (its numbers are in a table), so it takes no focus.
          accessibilityLayer={false}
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
              dot={<Marker shape={line.shape} color={line.color} />}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </div>

      <div className="overflow-x-auto">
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
                  <span className="flex min-w-0 items-center gap-1.5">
                    <MarkerKey shape={line.shape} color={line.color} dashed={!line.player} />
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
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {count(line.results.length, "result")}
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
    </Section>
  );
}
