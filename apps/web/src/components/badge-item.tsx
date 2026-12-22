import { formatDay, type Badge, type IsoDate, type Player, type PlayerId } from "@cheap-pop/core";
import { cn } from "cn";
import type { BadgeHolder } from "@/lib/awards";
import { roman } from "@/lib/format";
import { BadgeIcon } from "./badge-icon";
import { PlayerName } from "./player-name";

/** One badge's row: greyed, with "Nobody yet", until someone earns it. */
export function BadgeItem({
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
