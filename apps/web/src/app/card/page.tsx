import { GameList } from "@/components/game-list";

// Every game, linking to its page. The Card screen (#128) grows from it.
export default function Card() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">The Card</h1>
        <p className="text-sm text-muted-foreground">Every game the group plays.</p>
      </header>
      <GameList />
    </main>
  );
}
