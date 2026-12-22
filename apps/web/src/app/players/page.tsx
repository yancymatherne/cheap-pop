import type { Metadata } from "next";
import { LinkCard } from "@/components/link-card";
import { PlayerList } from "@/components/players/player-list";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/page-header";
import { PAGES } from "@/lib/pages";

export const metadata: Metadata = { title: PAGES.players.title };

export default function Players() {
  return (
    <Shell>
      <PageHeader title={PAGES.players.title} subtitle="Everyone in the group." />
      <PlayerList />
      <LinkCard page={PAGES.rivalry} detail="Any two players, head to head" />
    </Shell>
  );
}
