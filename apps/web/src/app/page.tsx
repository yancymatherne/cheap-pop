import Link from "next/link";
import { GameList } from "@/components/game-list";

// A basic home: every game, linking to its page. The real Home replaces it in M4.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 p-4 sm:p-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Cheap Pop</h1>
        <p className="text-sm text-muted-foreground">Daily puzzle scores from the group chat.</p>
        <p className="mt-2 text-sm">
          <Link href="/overall" className="font-medium underline underline-offset-2">
            Overall: how everyone compares
          </Link>
        </p>
      </header>
      <GameList />
    </main>
  );
}
