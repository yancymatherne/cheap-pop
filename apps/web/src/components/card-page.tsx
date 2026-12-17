"use client";

import Link from "next/link";
import { Temporal, type Player } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { latestDate } from "@cheap-pop/stats";
import { RECENT_DAYS, theCard, type CardGame } from "@/lib/card";
import { useData } from "@/lib/data/use-data";
import { formatDay } from "@/lib/games";
import { Avatar } from "./avatar";
import { Notice, loadSiteData, pendingView } from "./data-view";
import { PlayLink } from "./play-link";

type Game = Manifest["games"][number];

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** A month as "Aug 2025", for when a retired game was last played. */
const formatMonth = (date: string) =>
  Temporal.PlainDate.from(date).toLocaleString("en-US", { month: "short", year: "numeric" });

/**
 * The Card: a play link for every game the group plays now, the busiest first, with who has
 * played on the latest day. Games nobody has played in a while fold away at the bottom.
 */
export function CardPage() {
  const state = useData(loadSiteData);
  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const { manifest, results } = state.data;
  const latest = latestDate(results);
  const players = manifest.players.filter((player) => player.mergedInto === undefined);
  const games = new Map(manifest.games.map((game) => [game.id, game]));
  const { active, retired } = theCard([...games.keys()], results, latest);

  return (
    <Shell>
      <header>
        <h1 className="font-heading text-3xl font-bold tracking-tight">The Card</h1>
        <p className="text-sm text-muted-foreground">
          {formatDay(latest)} · {count(active.length, "game", "games")} on the card
        </p>
      </header>

      {active.length === 0 ? (
        <Notice title="No games yet">Nobody has posted a result so far.</Notice>
      ) : (
        <ul className="flex flex-col gap-2">
          {active.map((entry) => (
            <CardRow
              key={entry.game}
              entry={entry}
              game={games.get(entry.game)!}
              players={players}
            />
          ))}
        </ul>
      )}

      {retired.length > 0 && (
        <details className="group rounded-xl border border-dashed">
          <summary className="cursor-pointer p-3 text-center text-sm font-medium">
            <span className="group-open:hidden">
              Show {count(retired.length, "retired game", "retired games")}
            </span>
            <span className="hidden group-open:inline">Hide retired games</span>
          </summary>
          <ul className="divide-y border-t">
            {retired.map(({ game, last }) => (
              <li key={game} className="relative flex items-center gap-3 p-3 hover:bg-muted/50">
                <div className="min-w-0 flex-1">
                  <GameLink game={games.get(game)!} />
                  <p className="text-xs text-muted-foreground">Last played {formatMonth(last)}</p>
                </div>
                <PlayLink game={games.get(game)!} className="relative" />
              </li>
            ))}
          </ul>
        </details>
      )}
    </Shell>
  );
}

/** One game on the card. The whole row opens the game's page; Play opens the game itself. */
function CardRow({
  entry,
  game,
  players,
}: {
  entry: CardGame;
  game: Game;
  players: readonly Player[];
}) {
  const played = players.filter((player) => entry.played.has(player.id));
  return (
    <li className="relative flex items-center gap-3 rounded-xl border bg-card p-3 hover:bg-muted/50">
      <div className="min-w-0 flex-1">
        <GameLink game={game} />
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          {played.length > 0 && (
            <span className="flex -space-x-1">
              {played.map((player) => (
                <Avatar key={player.id} player={player} />
              ))}
            </span>
          )}
          <span className="sr-only">
            {played.length > 0 && `Played: ${played.map((player) => player.name).join(", ")}. `}
          </span>
          {count(entry.recent, "result", "results")} in {RECENT_DAYS} days
        </p>
      </div>
      <PlayLink game={game} className="relative" />
    </li>
  );
}

/** The game's name, linking to its page; the link covers its whole row. */
function GameLink({ game }: { game: Game }) {
  return (
    <Link
      href={{ pathname: "/game", query: { id: game.id } }}
      className="font-semibold after:absolute after:inset-0"
    >
      {game.name}
    </Link>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-4 sm:p-6">
      {children}
    </main>
  );
}
