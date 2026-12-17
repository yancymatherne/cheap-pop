"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useData } from "@/lib/data/use-data";
import { formatDay } from "@/lib/games";
import { findPlayer, playerHref } from "@/lib/players";
import { latestDate } from "@cheap-pop/stats";
import { Avatar } from "./avatar";
import { CalendarHeatmap } from "./calendar-heatmap";
import { Notice, loadSiteData, pendingView } from "./data-view";

// The heatmap's span, ending with the latest week in the data.
const WEEKS = 15;

/**
 * A player's page, found by any slug they have had. An old slug, or a merged player's, is
 * swapped in the address bar for the current one. The profile screen (#131) fills it in.
 */
export function PlayerPage() {
  const slug = useSearchParams().get("p") ?? "";
  const router = useRouter();
  const state = useData(loadSiteData);
  const player =
    state.status === "ready" ? findPlayer(state.data.manifest.players, slug) : undefined;
  const current = player?.slugs[0];

  useEffect(() => {
    if (player && current !== slug) router.replace(playerHref(player));
  }, [player, current, slug, router]);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;
  if (!player) {
    return (
      <Shell>
        <Notice title="Player not found">
          There is no player called “{slug}”.{" "}
          <Link href="/players" className="underline underline-offset-2">
            See everyone
          </Link>
          .
        </Notice>
      </Shell>
    );
  }

  const theirs = state.data.results.filter((result) => result.player === player.id);
  const games = new Set(theirs.map((result) => result.game)).size;
  const first = theirs.map((result) => result.date).toSorted()[0];
  const perDay = new Map(
    [...Map.groupBy(theirs, (result) => result.date)].map(([date, own]) => [date, own.length]),
  );
  return (
    <Shell>
      <header className="flex items-center gap-4">
        <Avatar player={player} size={64} />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{player.name}</h1>
          <p className="text-sm text-muted-foreground">
            {theirs.length.toLocaleString("en-US")} results in {games} games
            {first && `, since ${formatDay(first)}`}
          </p>
        </div>
      </header>

      <section aria-labelledby="days-heading" className="rounded-2xl border bg-card p-4">
        <h2 id="days-heading" className="font-heading text-lg font-bold">
          Results per day · {WEEKS} weeks
        </h2>
        <div className="mt-3">
          <CalendarHeatmap
            values={perDay}
            end={latestDate(state.data.results)}
            weeks={WEEKS}
            color={player.color}
            label={`${player.name}'s results per day`}
            describe={(count) => `${count} ${count === 1 ? "result" : "results"}`}
          />
        </div>
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <nav className="text-sm">
        <Link href="/players" className="text-muted-foreground underline-offset-2 hover:underline">
          ← Players
        </Link>
      </nav>
      {children}
    </main>
  );
}
