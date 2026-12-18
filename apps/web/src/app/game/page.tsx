import type { Metadata } from "next";
import { Suspense } from "react";
import { GamePage } from "@/components/game/game-page";

export const metadata: Metadata = { title: "Game" };

// One static page for every game; `?id=` picks the game in the browser, so a new game
// needs no rebuild. The search params are only known in the browser, hence Suspense.
export default function Game() {
  return (
    <Suspense>
      <GamePage />
    </Suspense>
  );
}
