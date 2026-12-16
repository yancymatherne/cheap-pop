import type { Player } from "@cheap-pop/core";
import { Avatar } from "./avatar";

/** A player's avatar and name. The name truncates; the color is never the only label. */
export function PlayerName({ player }: { player: Player | undefined }) {
  if (!player) return <span className="text-muted-foreground">Unknown</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar player={player} />
      <span className="truncate">{player.name}</span>
    </span>
  );
}
