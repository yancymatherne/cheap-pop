"use client";

import { dayOf } from "@cheap-pop/core";
import Link from "next/link";
import { useData } from "@/lib/data/use-data";
import { formatDay, resultCounts } from "@/lib/games";
import { loadSiteData, pendingView } from "./data-view";

const plural = (count: number) =>
  `${count.toLocaleString("en-US")} result${count === 1 ? "" : "s"}`;

/** Every game in the published data, most results first, each linking to its page. */
export function GameList() {
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return pending;

  const { manifest, results } = state.data;
  const counts = resultCounts(results);
  const games = manifest.games.toSorted(
    (a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.name.localeCompare(b.name),
  );

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="games-heading">
        <h2 id="games-heading" className="text-lg font-semibold">
          Games
        </h2>
        <ul className="mt-3 divide-y text-sm">
          {games.map((game) => (
            <li key={game.id}>
              <Link
                href={{ pathname: "/game", query: { id: game.id } }}
                className="flex items-center justify-between gap-3 py-3 hover:bg-muted/50"
              >
                <span className="font-medium">{game.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {plural(counts.get(game.id) ?? 0)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-xs text-muted-foreground">
        Updated {formatDay(dayOf(manifest.lastUpdated))}
      </p>
    </div>
  );
}
