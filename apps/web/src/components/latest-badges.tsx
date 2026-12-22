import { formatDay, type IsoDate, type Player, type PlayerId } from "@cheap-pop/core";
import { cn } from "cn";
import Link from "next/link";
import type { ShownAward } from "@/lib/awards";
import { BadgeIcon } from "./badge-icon";
import { Section } from "./section";
import { PAGES, badgeHref } from "@/lib/pages";

/** Cards in the strip. */
const SHOWN = 8;

/**
 * The newest badges earned, as a strip of cards to scroll sideways: each the badge, who earned
 * it and when, linking to the badge on the badges page. On Home they are anyone's; on a player's
 * page only theirs, so the cards leave out the name.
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
  if (awards.length === 0) return null;
  return (
    <Section
      id="badges-heading"
      title="Latest badges"
      aside={
        <Link href={PAGES.badges.href} className="hover:text-foreground">
          All badges →
        </Link>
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
        {awards.slice(0, SHOWN).map((award) => {
          const earnedOn = formatDay(award.earnedOn, latest);
          return (
            <li
              key={`${award.player}|${award.badge}|${award.tier ?? 0}|${award.earnedOn}`}
              className="w-40 flex-none snap-start"
            >
              <Link
                href={badgeHref(award.badge)}
                className="block h-full rounded-2xl border bg-card p-3.5 hover:bg-muted/50"
              >
                <BadgeIcon icon={award.definition.icon} />
                <p className="mt-2.5 text-sm font-semibold">{award.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {players
                    ? `${players.get(award.player)?.name ?? "Unknown"} · ${earnedOn}`
                    : earnedOn}
                </p>
                {award.detail && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {award.detail}
                  </p>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
