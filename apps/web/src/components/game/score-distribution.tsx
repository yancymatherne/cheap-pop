import { Fragment } from "react";
import type { Result } from "@cheap-pop/core";
import { buckets, byPlayer, counts, pointsTable } from "@/lib/game-stats";
import { formatAverage, scaleAverage, type Scale } from "@/lib/leaderboard";
import { playerStyle } from "@/lib/player-color";
import { PlayerName } from "../player-name";
import { Section } from "../section";
import { useReadySiteData } from "@/lib/site-data";

/**
 * How each player's results spread over the game's own score, the most played first: a bar
 * per value or per bin, each with its count as text, in the player's color.
 */
export function ScoreDistribution({
  results,
  scale,
  label,
}: {
  results: readonly Result[];
  scale: Scale;
  /** What the score counts: "mistakes", "score". */
  label: string;
}) {
  const { players } = useReadySiteData();
  const bars = buckets(results, scale);
  return (
    <Section
      id="distribution-heading"
      title="Distribution"
      about={`Results by ${label}, all time.`}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        {byPlayer(results).map(([id, own]) => {
          const player = players.get(id);
          const average = scaleAverage(own, scale);
          const tally = counts(own, scale, bars);
          const most = tally.reduce((top, bar) => Math.max(top, bar.resultCount), 0);
          return (
            <div key={id} className="player" style={player && playerStyle(player.color)}>
              <h3 className="flex items-baseline gap-2 text-sm font-medium">
                <PlayerName player={player} />
                <span className="shrink-0 font-normal text-muted-foreground">
                  avg {formatAverage(average)}
                </span>
              </h3>
              <dl className="mt-1 grid grid-cols-[auto_1fr] items-center gap-x-2 text-xs tabular-nums">
                {tally.map(({ bucket, resultCount }) => (
                  <Fragment key={bucket.label}>
                    <dt className="text-muted-foreground">{bucket.label}</dt>
                    <dd className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="h-3 rounded-sm bg-(--player)"
                        style={{ width: `${(resultCount / most) * 80}%` }}
                      />
                      {resultCount}
                    </dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          );
        })}
      </div>
    </Section>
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
    <Section
      id="points-heading"
      title="Points table"
      about="Fixed per game, so past days never change."
    >
      <dl className="flex flex-wrap gap-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-12 rounded-lg bg-muted px-3 py-2 text-center">
            <dt className="font-heading text-lg font-bold">{row.label}</dt>
            <dd className="text-xs text-muted-foreground tabular-nums">{row.points}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
