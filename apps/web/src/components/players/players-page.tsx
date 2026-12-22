"use client";

import { count } from "@cheap-pop/core";
import { inPeriod, puzzlerRating } from "@cheap-pop/stats";
import Link from "next/link";
import { formatRating } from "@/lib/boards";
import { PAGES, playerHref } from "@/lib/pages";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { LinkCard } from "../link-card";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Shell } from "../shell";

/**
 * Everyone in the published data, by name, each linking to their page, then rivalries. Each
 * says where they stand on the belt, their newest badge and their results, with this week's
 * Puzzler Rating on the right.
 */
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
  const { manifest, results, latest, awards, champion, contender } = useReadySiteData();
  const players = manifest.players.toSorted((a, b) => a.name.localeCompare(b.name));

  return (
    <>
      <PageHeader
        title={PAGES.players.title}
        subtitle="Everyone in the group, with this week's Puzzler Rating."
      />
      <ul className="divide-y text-sm">
        {players.map((player) => {
          const theirs = results.filter((result) => result.player === player.id);
          const rating = puzzlerRating(inPeriod(theirs, "week", latest));
          // Awards are newest first.
          const newest = awards.find((award) => award.player === player.id);
          const detail = [
            player.id === champion && "Champion",
            player.id === contender && "Number one contender",
            // A no-break space keeps the icon with the name.
            newest && `${newest.definition.icon}\u00A0${newest.title}`,
            count(theirs.length, "result"),
          ]
            .filter(Boolean)
            .join(" · ");
          return (
            <li key={player.id}>
              <Link
                href={playerHref(player)}
                className="flex items-center gap-3 py-3 hover:bg-muted/50"
              >
                <PlayerName
                  player={player}
                  variant="list"
                  link={false}
                  detail={detail}
                  className="flex-1"
                />
                <span className="shrink-0 text-right">
                  <span className="block font-heading text-lg font-bold tabular-nums">
                    {rating ? formatRating(rating.rating) : "–"}
                  </span>
                  <span className="block text-xs text-muted-foreground">this week</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <LinkCard page={PAGES.rivalry} detail="Any two players, head to head" />
    </>
  );
}
