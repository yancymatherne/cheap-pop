import type { Player } from "@cheap-pop/core";
import Link from "next/link";
import type { ReactNode } from "react";
import { playerHref } from "@/lib/players";
import { cn } from "cn";
import { Avatar } from "./avatar";

/**
 * A player's avatar and name: the one way a player is shown by name. It links to their page
 * unless `link` is false, as in a row that is itself a link. The name truncates; the color is
 * never the only label.
 */
export function PlayerName({
  player,
  link = true,
  size = 20,
  detail,
  end = false,
  className,
}: {
  player: Player | undefined;
  link?: boolean;
  /** The avatar's width and height in pixels, as for `Avatar`. */
  size?: number;
  /** A muted line under the name, such as a count of results. */
  detail?: ReactNode;
  /** The avatar after the name and the text aligned right, for the right-hand side of a pair. */
  end?: boolean;
  /** Placement and type for the whole, such as `flex-1` or `font-semibold`. */
  className?: string;
}) {
  if (!player) return <span className={cn("text-muted-foreground", className)}>Unknown</span>;
  const classes = cn(
    "flex min-h-6 min-w-0 items-center",
    size >= 32 ? "gap-3" : "gap-2",
    end && "flex-row-reverse text-right",
    className,
  );
  const content = (
    <>
      <Avatar player={player} size={size} />
      {detail === undefined ? (
        <span className="truncate">{player.name}</span>
      ) : (
        <span className="min-w-0">
          <span className="block truncate">{player.name}</span>
          <span className="block text-xs font-normal text-muted-foreground">{detail}</span>
        </span>
      )}
    </>
  );
  if (!link) return <span className={classes}>{content}</span>;
  return (
    <Link href={playerHref(player)} className={cn(classes, "underline-offset-2 hover:underline")}>
      {content}
    </Link>
  );
}
