import type { Metadata } from "next";
import { PlayersPage } from "@/components/players/players-page";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.players.title };

export default function Players() {
  return <PlayersPage />;
}
