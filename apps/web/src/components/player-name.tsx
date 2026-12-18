import type { Player } from "@cheap-pop/core";
import Link from "next/link";
import { playerHref } from "@/lib/players";
import { Avatar } from "./avatar";

/**
 * A player's avatar and name, linking to their page. The name truncates; the color is never
 * the only label.
 */
export function PlayerName({ player }: { player: Player | undefined }) {
  if (!player) return <span className="text-muted-foreground">Unknown</span>;
  return (
    <Link
      href={playerHref(player)}
      className="flex min-h-6 min-w-0 items-center gap-2 underline-offset-2 hover:underline"
    >
      <Avatar player={player} />
      <span className="truncate">{player.name}</span>
    </Link>
  );
}
