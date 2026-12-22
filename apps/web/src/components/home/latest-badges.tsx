import { formatDay, type IsoDate, type Player, type PlayerId } from "@cheap-pop/core";
import Link from "next/link";
import type { ShownAward } from "@/lib/awards";
import { BadgeIcon } from "../badge-icon";
import { Section } from "../section";
import { PAGES, badgeHref } from "@/lib/pages";

/** Cards in the strip. */
const SHOWN = 8;

/**
 * The newest badges anyone earned, as a strip of cards to scroll sideways: each the badge, who
 * earned it and when, linking to the badge on the badges page.
 */
export function LatestBadges({
  awards,
  players,
  latest,
}: {
  awards: readonly ShownAward[];
  players: ReadonlyMap<PlayerId, Player>;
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
      <ul className="-mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1">
        {awards.slice(0, SHOWN).map((award) => {
          const player = players.get(award.player);
          return (
            <li
              key={`${award.player}|${award.badge}|${award.tier ?? 0}`}
              className="w-40 flex-none snap-start"
            >
              <Link
                href={badgeHref(award.badge)}
                className="block h-full rounded-2xl border bg-card p-3.5 hover:bg-muted/50"
              >
                <BadgeIcon icon={award.definition.icon} />
                <p className="mt-2.5 text-sm font-semibold">{award.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {player?.name ?? "Unknown"} · {formatDay(award.earnedOn, latest)}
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
