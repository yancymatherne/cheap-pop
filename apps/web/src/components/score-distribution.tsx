import { Fragment } from "react";
import type { Player, Result } from "@cheap-pop/core";
import { buckets, byPlayer, counts, pointsTable } from "@/lib/game-stats";
import { formatAverage, type Scale } from "@/lib/leaderboard";
import { playerStyle } from "@/lib/player-color";
import { PlayerName } from "./player-name";

/**
 * How each player's results spread over the game's own score, the most played first: a bar
 * per value or per bin, each with its count as text, in the player's color.
 */
export function ScoreDistribution({
  results,
  scale,
  label,
  players,
}: {
  results: readonly Result[];
  scale: Scale;
  /** What the score counts: "mistakes", "score". */
  label: string;
  players: ReadonlyMap<string, Player>;
}) {
  const bars = buckets(results, scale);
  return (
    <section aria-labelledby="distribution-heading">
      <h2 id="distribution-heading" className="text-lg font-semibold">
        Distribution
      </h2>
      <p className="text-sm text-muted-foreground">Results by {label}, all time.</p>
      <div className="mt-3 grid gap-6 sm:grid-cols-2">
        {byPlayer(results).map(([id, own]) => {
          const player = players.get(id);
          const values = own.map((result) => scale.of(result)).filter((v) => v !== undefined);
          const average = values.reduce((sum, v) => sum + v, 0) / values.length;
          const tally = counts(own, scale, bars);
          const most = Math.max(...tally);
          return (
            <div key={id} className="player" style={player && playerStyle(player.color)}>
              <h3 className="flex items-baseline gap-2 text-sm font-medium">
                <PlayerName player={player} />
                <span className="shrink-0 font-normal text-muted-foreground">
                  avg {formatAverage(values.length > 0 ? average : undefined)}
                </span>
              </h3>
              <dl className="mt-1 grid grid-cols-[auto_1fr] items-center gap-x-2 text-xs tabular-nums">
                {bars.map((bucket, index) => (
                  <Fragment key={bucket.label}>
                    <dt className="text-muted-foreground">{bucket.label}</dt>
                    <dd className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-3 rounded-sm bg-(--player)"
                        style={{ width: `${(tally[index]! / most) * 80}%` }}
                      />
                      {tally[index]}
                    </dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/**
 * What each value of a small whole-number score has been worth in points, so a day's points
 * can be read off. Nothing for a binned score, whose bins span many points.
 */
export function PointsTable({ results, scale }: { results: readonly Result[]; scale: Scale }) {
  const bars = buckets(results, scale);
  if (bars.some((bucket) => bucket.from !== bucket.to)) return null;
  const rows = pointsTable(results, scale, bars);
  return (
    <section aria-labelledby="points-heading">
      <h2 id="points-heading" className="text-lg font-semibold">
        Points table
      </h2>
      <p className="text-sm text-muted-foreground">Fixed per game, so past days never change.</p>
      <dl className="mt-3 flex flex-wrap gap-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-12 rounded-lg bg-muted px-3 py-2 text-center">
            <dt className="font-heading text-lg font-bold">{row.label}</dt>
            <dd className="text-xs text-muted-foreground tabular-nums">{row.points}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
