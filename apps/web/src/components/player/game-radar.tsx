"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, Tooltip } from "recharts";
import { count, type Player, type Result } from "@cheap-pop/core";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { mostPlayed } from "@/lib/games";
import { gameAverages, type GameAverages } from "@/lib/profile";
import { usePlayerShade } from "@/lib/use-player-shade";

/** Spokes: the group's most-played games. */
export const RADAR_GAMES = 10;

/** One spoke: a game and its averages. */
interface Spoke extends GameAverages {
  game: string;
  name: string;
}

/** Where the player's point sits on a spoke: their average, or the center for a game they have not played. */
const playerPoint = (spoke: Spoke) => spoke.player ?? 0;

const rounded = (value: number | undefined) => (value === undefined ? "–" : Math.round(value));

/**
 * A player's average points in the group's ten most-played games as a radar chart: one labelled
 * spoke per game from 0 to 100, the same spokes in the same order for every player, their shape
 * filled in their color over everyone else's dashed outline, so neither relies on color. No
 * minimum (ADR-005): the tooltip and the table under it, for screen readers, give the results
 * each average rests on.
 */
export function GameRadar({
  results,
  player,
  name,
}: {
  results: readonly Result[];
  player: Player;
  /** A game's name, from its ID. */
  name: (game: string) => string;
}) {
  const color = usePlayerShade()(player.color);
  const averages = gameAverages(results, player.id);
  const spokes = mostPlayed(results, RADAR_GAMES).map((game): Spoke => {
    const { player: mine, results: posted, others } = averages.get(game)!;
    return { game, name: name(game), player: mine, results: posted, others };
  });
  if (spokes.length === 0) return null;

  return (
    <>
      <div aria-hidden="true">
        <RadarChart
          // The chart is hidden from screen readers (its numbers are in a table), so it takes no focus.
          accessibilityLayer={false}
          responsive
          data={spokes}
          outerRadius="68%"
          style={{ width: "100%", height: 300 }}
          margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <PolarGrid stroke="var(--border)" />
          <PolarAngleAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 100]} tickCount={5} tick={false} axisLine={false} />
          <Tooltip
            cursor={{ stroke: "var(--border)" }}
            content={<SpokeTip spokes={spokes} player={player} />}
          />
          <Radar
            dataKey="others"
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            fill="none"
            isAnimationActive={false}
          />
          <Radar
            dataKey={playerPoint}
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
          <svg width="18" height="8">
            <line x1="0" y1="4" x2="18" y2="4" stroke={color} strokeWidth="2" />
          </svg>
          {player.name}
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="18" height="8">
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
          {spokes.map((spoke) => (
            <tr key={spoke.game}>
              <th scope="row">{spoke.name}</th>
              <td>
                {spoke.player === undefined
                  ? "–"
                  : `${rounded(spoke.player)}, ${count(spoke.results, "result")}`}
              </td>
              <td>{rounded(spoke.others)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/**
 * A spoke's tooltip: the game, the player's average and the results behind it, everyone else's.
 * Recharts adds `active` and `label`, the spoke's game name.
 */
function SpokeTip({
  spokes,
  player,
  active,
  label,
}: {
  spokes: readonly Spoke[];
  player: Player;
  active?: boolean;
  label?: string | number;
}) {
  const spoke = active ? spokes.find((candidate) => candidate.name === label) : undefined;
  if (!spoke) return null;
  return (
    <div style={{ ...TOOLTIP_STYLE, borderWidth: 1, padding: "6px 10px" }}>
      <p className="font-semibold">{spoke.name}</p>
      <p>
        {player.name}:{" "}
        {spoke.player === undefined
          ? "not played"
          : `${rounded(spoke.player)} (${count(spoke.results, "result")})`}
      </p>
      <p className="text-muted-foreground">Everyone else: {rounded(spoke.others)}</p>
    </div>
  );
}
