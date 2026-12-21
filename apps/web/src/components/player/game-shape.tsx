"use client";

import { useTheme } from "next-themes";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart } from "recharts";
import { count, playerShades, type Player } from "@cheap-pop/core";
import type { ShapeGame } from "@/lib/profile";

/**
 * A player's average points in the group's most-played games as a spider chart, one labelled
 * spoke per game from 0 to 100, their shape filled in their color over everyone else's dashed outline, so neither relies on
 * color. A table under it, for screen readers, has every number.
 */
export function GameShape({
  shape,
  player,
  name,
}: {
  shape: readonly ShapeGame[];
  player: Player;
  /** A game's name, from its ID. */
  name: (game: string) => string;
}) {
  // Recharts draws with SVG attributes, so the player's shade is picked here, not in CSS.
  const dark = useTheme().resolvedTheme === "dark";
  const color = playerShades(player.color)[dark ? "dark" : "light"];
  // A game they have not played sits at the center.
  const data = shape.map((game) => ({ ...game, name: name(game.game), drawn: game.player ?? 0 }));

  return (
    <>
      <div aria-hidden="true">
        <RadarChart
          // The chart is hidden from screen readers (its numbers are in a table), so it takes no focus.
          accessibilityLayer={false}
          responsive
          data={data}
          outerRadius="68%"
          style={{ width: "100%", height: 300 }}
          margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={false} axisLine={false} />
          <Radar
            dataKey="others"
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            fill="none"
            isAnimationActive={false}
          />
          <Radar
            dataKey="drawn"
            stroke={color}
            strokeWidth={2}
            fill={color}
            fillOpacity={0.25}
            dot={{ r: 2.5, fill: color, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </RadarChart>
      </div>
      <p aria-hidden="true" className="flex justify-center gap-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <svg width="18" height="8" aria-hidden="true">
            <line x1="0" y1="4" x2="18" y2="4" stroke={color} strokeWidth="2" />
          </svg>
          {player.name}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="18" height="8" aria-hidden="true">
            <line
              x1="0"
              y1="4"
              x2="18"
              y2="4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
          </svg>
          Everyone else
        </span>
      </p>
      <table className="sr-only">
        <caption>Average points per game</caption>
        <thead>
          <tr>
            <th scope="col">Game</th>
            <th scope="col">{player.name}</th>
            <th scope="col">Everyone else</th>
          </tr>
        </thead>
        <tbody>
          {data.map((game) => (
            <tr key={game.game}>
              <th scope="row">{game.name}</th>
              <td>
                {game.player === undefined
                  ? "–"
                  : `${Math.round(game.player)}, ${count(game.results, "result")}`}
              </td>
              <td>{game.others === undefined ? "–" : Math.round(game.others)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
