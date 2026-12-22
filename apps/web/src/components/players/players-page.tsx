"use client";

import { count } from "@cheap-pop/core";
import Link from "next/link";
import { PAGES, playerHref } from "@/lib/pages";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { LinkCard } from "../link-card";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Shell } from "../shell";

/** Everyone in the published data, by name, each linking to their page, then rivalries. */
export function PlayersPage() {
  return (
    <Shell>
      <WhenReady>
        <PlayersContent />
      </WhenReady>
    </Shell>
  );
}

function PlayersContent() {
  const { manifest, results } = useReadySiteData();
  const players = manifest.players.toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader title={PAGES.players.title} subtitle="Everyone in the group." />
      <ul className="divide-y text-sm">
        {players.map((player) => (
          <li key={player.id}>
            <Link
              href={playerHref(player)}
              className="flex items-center gap-3 py-3 hover:bg-muted/50"
            >
              <PlayerName player={player} variant="list" link={false} className="flex-1" />
              <span className="text-muted-foreground tabular-nums">
                {count(results.filter((result) => result.player === player.id).length, "result")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <LinkCard page={PAGES.rivalry} detail="Any two players, head to head" />
    </>
  );
}
