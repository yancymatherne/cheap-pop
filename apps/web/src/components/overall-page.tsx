"use client";

import Link from "next/link";
import { headToHead, type PairRecord } from "@cheap-pop/stats";
import { useData } from "@/lib/data/use-data";
import { Notice, PlayerName, loadSiteData, pendingView } from "./data-view";

const played = (pair: PairRecord) => pair.wins + pair.losses + pair.ties;

/** The pair from the side of whoever leads it, so each row reads "leader beat other". */
const leaderFirst = (pair: PairRecord): PairRecord =>
  pair.losses > pair.wins
    ? {
        player: pair.opponent,
        opponent: pair.player,
        wins: pair.losses,
        losses: pair.wins,
        ties: pair.ties,
      }
    : pair;

/**
 * The Overall page: how the group compares across every game. It starts with same-day
 * head-to-head; core metrics, the Puzzler Rating and leaderboards join it in M3.
 */
export function OverallPage() {
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const { manifest, results } = state.data;
  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const pairs = headToHead(results)
    .map(leaderFirst)
    .toSorted((a, b) => played(b) - played(a));

  return (
    <Shell>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Overall</h1>
        <p className="text-sm text-muted-foreground">Everyone, across every game.</p>
      </header>

      <section aria-labelledby="head-to-head-heading">
        <h2 id="head-to-head-heading" className="text-lg font-semibold">
          Head-to-head
        </h2>
        <p className="text-sm text-muted-foreground">
          Every time two players did the same puzzle, all time. More points wins.
        </p>
        {pairs.length === 0 ? (
          <div className="mt-3">
            <Notice title="No matchups yet">No two players have done the same puzzle.</Notice>
          </div>
        ) : (
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-muted-foreground">
              <tr className="border-b">
                <th scope="col" className="w-full py-2 font-normal">
                  Players
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Won
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Lost
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-normal">
                  Tied
                </th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((pair) => (
                <tr key={`${pair.player}|${pair.opponent}`} className="border-b last:border-0">
                  <td className="w-full max-w-0 py-2 font-medium">
                    <span className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-2">
                      <PlayerName player={players.get(pair.player)} />
                      <span className="hidden font-normal text-muted-foreground sm:inline">vs</span>
                      <span className="font-normal text-muted-foreground">
                        <PlayerName player={players.get(pair.opponent)} />
                      </span>
                    </span>
                  </td>
                  <td className="py-2 pl-3 text-right font-semibold tabular-nums">{pair.wins}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.losses}</td>
                  <td className="py-2 pl-3 text-right tabular-nums">{pair.ties}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 p-4 sm:p-6">
      <nav className="text-sm">
        <Link href="/" className="text-muted-foreground underline-offset-2 hover:underline">
          ← All games
        </Link>
      </nav>
      {children}
    </main>
  );
}
