"use client";

import type { Badge } from "@cheap-pop/core";
import { allBadges, gameBadges, wrestlingBadges } from "@cheap-pop/stats";
import { useEffect } from "react";
import { badgeHolders } from "@/lib/awards";
import { PAGES } from "@/lib/pages";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { BadgeItem } from "../badge-item";
import { Section } from "../section";
import { Shell } from "../shell";
import { HonorLinks } from "../honor-links";

/**
 * Every badge: its icon, name and rule, and who holds it, with their highest tier and when they
 * reached it. Badges nobody has earned yet are greyed, so the page is also what is left to earn.
 * Each badge's row is the target of its link elsewhere on the site (`badgeHref`).
 */
export function BadgesPage() {
  return (
    <Shell>
      <HonorLinks />
      <WhenReady>
        <BadgesContent />
      </WhenReady>
    </Shell>
  );
}

function BadgesContent() {
  const { awards, players, latest } = useReadySiteData();
  const holders = badgeHolders(awards);
  const earnedCount = allBadges.filter((badge) => holders.has(badge.id)).length;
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
        subtitle={`How to earn each badge, and who has. ${earnedCount} of ${allBadges.length} earned so far.`}
      />
      <Section id="wrestling-badges-heading" title="Wrestling badges" about="Earned in any game.">
        {badgeList(wrestlingBadges)}
      </Section>
      <Section id="game-badges-heading" title="Game badges" about="Each game's own.">
        {badgeList(gameBadges)}
      </Section>
    </>
  );
}
