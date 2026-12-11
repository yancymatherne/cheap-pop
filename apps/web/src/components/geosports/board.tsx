"use client";

import type { Player, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { api } from "@/lib/data/client";
import { useData } from "@/lib/data/use-data";
import { leaderboard } from "@/lib/leaderboard";

const GAME = "geosports";
const RECENT = 20;

async function loadBoard(): Promise<{ manifest: Manifest; results: Result[] }> {
  const manifest = await api.getManifest();
  const results = await api.getResults();
  return { manifest, results: results.filter((result) => result.game === GAME) };
}

const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

function PlayerName({ player }: { player: Player | undefined }) {
  if (!player) return <span className="text-muted-foreground">Unknown</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: player.color }}
      />
      <span className="truncate">{player.name}</span>
    </span>
  );
}

/** A bare-bones GeoSports page: a leaderboard and the latest results. Replaced by the game page (M2) and the real Home (M5). */
export function GeoSportsBoard() {
  const state = useData(loadBoard);

  if (state.status === "loading") {
    return <p className="text-sm text-muted-foreground">Loading scores…</p>;
  }
  if (state.status === "error") {
    if (state.error.kind === "missing" && state.error.file === "manifest.json") {
      return <Notice title="No scores yet">Nothing has been published. Check back soon.</Notice>;
    }
    return (
      <div role="alert">
        <Notice title="The scores could not be shown">{state.error.message}</Notice>
      </div>
    );
  }

  const { manifest, results } = state.data;
  if (results.length === 0) {
    return <Notice title="No GeoSports scores yet">Nobody has posted a result so far.</Notice>;
  }

  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const standings = leaderboard(results, manifest.players);
  const recent = results.toReversed().slice(0, RECENT);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="leaderboard-heading">
        <h2 id="leaderboard-heading" className="text-lg font-semibold">
          Leaderboard
        </h2>
        <p className="text-sm text-muted-foreground">Average score out of 1,000, all time.</p>
        <table className="mt-3 w-full text-sm">
          <thead className="text-left text-muted-foreground">
            <tr className="border-b">
              <th scope="col" className="w-8 py-2 font-normal">
                #
              </th>
              <th scope="col" className="py-2 font-normal">
                Player
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-normal">
                Played
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-normal">
                Best
              </th>
              <th scope="col" className="py-2 pl-3 text-right font-normal">
                Average
              </th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => (
              <tr key={row.player.id} className="border-b last:border-0">
                <td className="py-2 pr-2 text-muted-foreground tabular-nums">{index + 1}</td>
                <td className="py-2 font-medium">
                  <PlayerName player={row.player} />
                </td>
                <td className="py-2 text-right tabular-nums">{row.played}</td>
                <td className="py-2 text-right tabular-nums">{Math.round(row.best.points * 10)}</td>
                <td className="py-2 text-right font-semibold tabular-nums">
                  {Math.round(row.average * 10)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading" className="text-lg font-semibold">
          Recent results
        </h2>
        <ul className="mt-3 divide-y text-sm">
          {recent.map((result) => (
            <li key={`${result.puzzle}|${result.player}`} className="flex items-center gap-3 py-2">
              <span className="w-14 shrink-0 text-muted-foreground">{formatDay(result.date)}</span>
              <span className="min-w-0 flex-1 font-medium">
                <PlayerName player={players.get(result.player)} />
              </span>
              {/* Decorative, and the first thing to go on a narrow screen. */}
              <span className="hidden shrink-0 tracking-tight sm:inline" aria-hidden="true">
                {result.rounds?.map((round) => round.tier).join("")}
              </span>
              <span className="shrink-0 text-right tabular-nums sm:w-24">{result.raw}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-muted-foreground">
        Updated {formatDay(manifest.lastUpdated.slice(0, 10))}
      </p>
    </div>
  );
}
