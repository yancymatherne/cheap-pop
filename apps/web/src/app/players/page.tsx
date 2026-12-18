import { PlayerList } from "@/components/players/player-list";
import { Shell } from "@/components/shell";

export default function Players() {
  return (
    <Shell>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Players</h1>
        <p className="text-sm text-muted-foreground">Everyone in the group.</p>
      </header>
      <PlayerList />
    </Shell>
  );
}
