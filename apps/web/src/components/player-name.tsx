import type { Player } from "@cheap-pop/core";
import Link from "next/link";
import type { ReactNode } from "react";
import { playerHref } from "@/lib/players";
import { cn } from "cn";
import { Avatar } from "./avatar";

interface Common {
  player: Player | undefined;
  /** False in a row that is itself a link, so the row has one destination. */
  link?: boolean;
  /** The avatar after the name and the text aligned right, for the right-hand player of a pair. */
  end?: boolean;
  /** Placement only, such as `flex-1` or `shrink-0`: the variant sets the size and type. */
  className?: string;
}

type PlayerNameProps = Common &
  (
    | {
        /** A small avatar beside a name in the text's own type: in a sentence, table or card. Default. */
        variant?: "inline";
        detail?: never;
      }
    | {
        /** A large avatar beside a bold name, with an optional line under it: a row of a list. */
        variant: "list";
        /** A muted line under the name, such as a count of results. */
        detail?: ReactNode;
      }
  );

/**
 * A player's avatar and name: the one way a player is shown by name, in one of two variants.
 * It links to their page unless `link` is false. The name truncates; the color is never the
 * only label.
 */
export function PlayerName(props: PlayerNameProps) {
  const { player, link = true, end = false, className } = props;
  if (!player) return <span className={cn("text-muted-foreground", className)}>Unknown</span>;
  const list = props.variant === "list";
  const classes = cn(
    "flex min-h-6 min-w-0 items-center",
    list ? "gap-3 font-semibold" : "gap-2",
    end && "flex-row-reverse text-right",
    className,
  );
  const content = (
    <>
      <Avatar player={player} size={list ? 40 : 20} />
      {props.detail === undefined ? (
        <span className="truncate">{player.name}</span>
      ) : (
        <span className="min-w-0">
          <span className="block truncate">{player.name}</span>
          <span className="block text-xs font-normal text-muted-foreground">{props.detail}</span>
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
