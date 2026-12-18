import type { Metadata } from "next";
import { PlayerList } from "@/components/players/player-list";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Players" };

export default function Players() {
  return (
    <Shell>
      <PageHeader title="Players" subtitle="Everyone in the group." />
      <PlayerList />
    </Shell>
  );
}
