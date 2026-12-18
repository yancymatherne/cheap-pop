import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerPage } from "@/components/player/player-page";

export const metadata: Metadata = { title: "Player" };

// One static page for every player; `?p=` picks the player in the browser, by slug.
export default function Player() {
  return (
    <Suspense>
      <PlayerPage />
    </Suspense>
  );
}
