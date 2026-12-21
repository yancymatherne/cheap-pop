import type { Player } from "@cheap-pop/core";
import Link from "next/link";
import { playerHref } from "@/lib/players";
import { Avatar } from "./avatar";

/**
 * A player's avatar and name, linking to their page unless `link` is false, as in a row that is
 * itself a link. The name truncates; the color is never the only label.
 */
export function PlayerName({
  player,
  link = true,
}: {
  player: Player | undefined;
  link?: boolean;
}) {
  if (!player) return <span className="text-muted-foreground">Unknown</span>;
  const content = (
    <>
      <Avatar player={player} />
      <span className="truncate">{player.name}</span>
    </>
  );
  if (!link) return <span className="flex min-h-6 min-w-0 items-center gap-2">{content}</span>;
  return (
    <Link
      href={playerHref(player)}
      className="flex min-h-6 min-w-0 items-center gap-2 underline-offset-2 hover:underline"
    >
      {content}
    </Link>
  );
}
