"use client";

import Link from "next/link";
import { useData } from "@/lib/data/use-data";
import { playerHref } from "@/lib/players";
import { Avatar } from "./avatar";
import { loadSiteData, pendingView } from "./data-view";

const plural = (count: number) =>
  `${count.toLocaleString("en-US")} result${count === 1 ? "" : "s"}`;

/** Everyone in the published data, by name, each linking to their page. Merged players are left out. */
export function PlayerList() {
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return pending;

  const { manifest, results } = state.data;
  const players = manifest.players
    .filter((player) => player.mergedInto === undefined)
    .toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <ul className="divide-y text-sm">
      {players.map((player) => (
        <li key={player.id}>
          <Link
            href={playerHref(player)}
            className="flex items-center gap-3 py-3 hover:bg-muted/50"
          >
            <Avatar player={player} size={36} />
            <span className="flex-1 font-medium">{player.name}</span>
            <span className="text-muted-foreground tabular-nums">
              {plural(results.filter((result) => result.player === player.id).length)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
