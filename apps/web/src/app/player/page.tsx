import { Suspense } from "react";
import { PlayerPage } from "@/components/player/player-page";

// One static page for every player; `?p=` picks the player in the browser, by slug.
export default function Player() {
  return (
    <Suspense>
      <PlayerPage />
    </Suspense>
  );
}
