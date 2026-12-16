import { PlayerList } from "@/components/player-list";

export default function Players() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Players</h1>
        <p className="text-sm text-muted-foreground">Everyone in the group.</p>
      </header>
      <PlayerList />
    </main>
  );
}
