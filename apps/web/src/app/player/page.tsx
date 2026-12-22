import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerPage } from "@/components/player/player-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.player.title };

// One static page for every player; `?p=` picks the player in the browser, by slug.
export default function Player() {
  return (
    <Suspense>
      <PlayerPage />
    </Suspense>
  );
}
