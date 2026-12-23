"use client";

import { formatDay, listed, type IsoDate, type Player, type PlayerId } from "@cheap-pop/core";
import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { badgeCards, type ShownAward } from "@/lib/awards";
import { BadgeIcon } from "./badge-icon";
import { Section } from "./section";
import { PAGES, badgeHref } from "@/lib/pages";

/** Cards in the strip. */
const SHOWN = 8;

/**
 * The newest badges earned, as a strip of cards to scroll sideways: each the badge, who earned
 * it and when, linking to the badge on the badges page. Players who earned the same badge and
 * tier on one day share a card. On the badges page they are anyone's, and the link to all
 * badges is left out there; on a player's page only theirs, so the cards leave out the name.
 */
export function LatestBadges({
  awards,
  players,
  latest,
}: {
  awards: readonly ShownAward[];
  /** For naming who earned each; left out when every award is one player's. */
  players?: ReadonlyMap<PlayerId, Player>;
  latest: IsoDate;
}) {
  const onBadgesPage = usePathname() === PAGES.badges.href;
  const Card = onBadgesPage ? "a" : Link;
  if (awards.length === 0) return null;
  return (
    <Section
      id="badges-heading"
      title="Latest badges"
      aside={
        !onBadgesPage && (
          <Link href={PAGES.badges.href} className="hover:text-foreground">
            All badges →
          </Link>
        )
      }
    >
      <ul
        className={cn(
          "-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1",
          // A scrollbar that stays on screen from tablets up, where a mouse can't swipe: Chrome,
          // Edge and Safari draw it; Firefox keeps its own. Phones swipe edge to edge, with no bar.
          "sm:mx-0 sm:scroll-px-0 sm:px-0 sm:pb-3 sm:[&::-webkit-scrollbar]:h-1.5 sm:[&::-webkit-scrollbar-thumb]:rounded-full sm:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/30",
        )}
      >
        {badgeCards(awards, SHOWN).map(({ award, earners }) => {
          const earnedOn = formatDay(award.earnedOn, latest);
          const names =
            players && listed(earners.map((player) => players.get(player)?.name ?? "Unknown"));
          return (
            <li
              key={`${award.badge}|${award.tier ?? 0}|${award.earnedOn}`}
              className="w-40 flex-none snap-start"
            >
              {/* On the badges page, a plain anchor to the row, so the page sees the hash change. */}
              <Card
                href={onBadgesPage ? `#${award.badge}` : badgeHref(award.badge)}
                className="block h-full rounded-2xl border bg-card p-3.5 hover:bg-muted/50"
              >
                <BadgeIcon icon={award.definition.icon} />
                <p className="mt-2.5 text-sm font-semibold">{award.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {names ? `${names} · ${earnedOn}` : earnedOn}
                </p>
                {/* A detail is one player's, such as their count: shown only for one earner. */}
                {award.detail && earners.length === 1 && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {award.detail}
                  </p>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
