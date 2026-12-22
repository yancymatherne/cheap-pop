"use client";

import { formatDay, type Badge, type IsoDate, type Player, type PlayerId } from "@cheap-pop/core";
import { badges, gameBadges } from "@cheap-pop/stats";
import { cn } from "cn";
import { useEffect } from "react";
import { badgeHolders, type BadgeHolder } from "@/lib/awards";
import { PAGES } from "@/lib/pages";
import { roman } from "@/lib/format";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { BadgeIcon } from "../badge-icon";
import { Section } from "../section";
import { Shell } from "../shell";

/**
 * Every badge: its icon, name and rule, and who holds it, with their highest tier and when they
 * reached it. Badges nobody has earned yet are greyed, so the page is also what is left to earn.
 * Each badge's row is the target of its link elsewhere on the site (`badgeHref`).
 */
export function BadgesPage() {
  return (
    <Shell back={PAGES.boards}>
      <WhenReady>
        <BadgesContent />
      </WhenReady>
    </Shell>
  );
}

function BadgesContent() {
  const { awards, players, latest } = useReadySiteData();
  const holders = badgeHolders(awards);
  const gameIds = new Set(gameBadges.map((badge) => badge.id));
  const earnedCount = badges.filter((badge) => holders.has(badge.id)).length;
  // A link to one badge (`badgeHref`): the rows render only once the data is in, after the
  // browser looked for the anchor, so scroll to it here and mark it.
  const target = decodeURIComponent(window.location.hash.slice(1));
  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView({ block: "start" });
  }, [target]);
  const badgeList = (shown: readonly Badge[]) => (
    <ul className="divide-y rounded-2xl border bg-card">
      {shown.map((badge) => (
        <BadgeItem
          key={badge.id}
          badge={badge}
          holders={holders.get(badge.id) ?? []}
          targeted={badge.id === target}
          players={players}
          latest={latest}
        />
      ))}
    </ul>
  );

  return (
    <>
      <PageHeader
        title={PAGES.badges.title}
        subtitle={`How to earn each badge, and who has. ${earnedCount} of ${badges.length} earned so far.`}
      />
      <Section id="wrestling-badges-heading" title="Wrestling badges" about="Earned in any game.">
        {badgeList(badges.filter((badge) => !gameIds.has(badge.id)))}
      </Section>
      <Section id="game-badges-heading" title="Game badges" about="Each game's own.">
        {badgeList(gameBadges)}
      </Section>
    </>
  );
}

/** One badge's row: greyed, with "Nobody yet", until someone earns it. */
function BadgeItem({
  badge,
  holders,
  players,
  latest,
  targeted,
}: {
  badge: Badge;
  holders: readonly BadgeHolder[];
  players: ReadonlyMap<PlayerId, Player>;
  latest: IsoDate;
  /** The badge a link pointed to, marked. */
  targeted: boolean;
}) {
  const nobody = holders.length === 0;
  return (
    <li
      id={badge.id}
      className={cn(
        "flex scroll-mt-4 gap-3 px-4 py-3 text-sm md:scroll-mt-20",
        targeted && "bg-muted/50",
      )}
    >
      <BadgeIcon icon={badge.icon} faded={nobody} />
      <div className="min-w-0 flex-1">
        <h3 className={cn("font-medium", nobody && "text-muted-foreground")}>{badge.name}</h3>
        <p className="text-muted-foreground">{badge.rule}</p>
        {nobody ? (
          <p className="mt-1 text-xs text-muted-foreground">Nobody yet</p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
            {holders.map((holder) => (
              <li key={holder.player} className="flex items-center gap-1.5 text-xs">
                <PlayerName player={players.get(holder.player)} />
                <span className="text-muted-foreground">
                  {[
                    holder.tier !== undefined && badge.kind === "tiered" && roman(holder.tier),
                    holder.awardCount > 1 && badge.kind !== "tiered" && `×${holder.awardCount}`,
                    formatDay(holder.since, latest),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
