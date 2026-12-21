import type { Metadata } from "next";
import Link from "next/link";
import { PlayerList } from "@/components/players/player-list";
import { Shell } from "@/components/shell";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Players" };

export default function Players() {
  return (
    <Shell>
      <PageHeader title="Players" subtitle="Everyone in the group." />
      <PlayerList />
      <Link
        href="/rivalry"
        className="flex items-center justify-between rounded-2xl border bg-card px-4 py-3 text-sm font-medium hover:bg-muted/50"
      >
        Rivalries
        <span className="text-muted-foreground">Any two players, head to head →</span>
      </Link>
    </Shell>
  );
}
