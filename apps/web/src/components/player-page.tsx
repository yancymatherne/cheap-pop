"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useData } from "@/lib/data/use-data";
import { formatDay } from "@/lib/games";
import { findPlayer, playerHref } from "@/lib/players";
import { latestDate } from "@cheap-pop/stats";
import { MEASURES, perDay } from "@/lib/activity";
import { playerStyle } from "@/lib/player-color";
import { bestGames, profileWeek, ratingTrend, rivals } from "@/lib/profile";
import { Avatar } from "./avatar";
import { CalendarHeatmap } from "./calendar-heatmap";
import { Notice, loadSiteData, pendingView } from "./data-view";
import { PlayerName } from "./player-name";
import { RatingParts } from "./rating-parts";
import { RatingTrend } from "./rating-trend";

// The span of the rating trend and the calendar, ending with the latest week in the data.
const WEEKS = 15;

/**
 * A player's page, found by any slug they have had. An old slug, or a merged player's, is
 * swapped in the address bar for the current one. The profile (research/05, the Player mockup):
 * this week's tiles and rating parts, the rating trend, average points per day, head-to-head and
 * best games.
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

  const { results, manifest } = state.data;
  const latest = latestDate(results);
  const theirs = results.filter((result) => result.player === player.id);
  const games = new Set(theirs.map((result) => result.game)).size;
  const first = theirs.map((result) => result.date).toSorted()[0];
  const week = profileWeek(results, player.id, latest);
  const players = new Map(manifest.players.map((one) => [one.id, one]));
  const gameNames = new Map(manifest.games.map((game) => [game.id, game.name]));
  const points = MEASURES.find((measure) => measure.id === "points")!;
  const best = bestGames(results, player.id).slice(0, 3);
  const records = rivals(results, player.id);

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

      <div className="player grid grid-cols-2 gap-3" style={playerStyle(player.color)}>
        <Tile label="Puzzler Rating · week" strong>
          <span className="font-heading text-3xl font-bold tabular-nums">
            {week.rating ? week.rating.rating.toFixed(1) : "–"}
          </span>
          {week.change !== undefined && (
            <span className="text-xs">
              {week.change >= 0 ? "▲" : "▼"} {Math.abs(week.change).toFixed(1)} vs last week
            </span>
          )}
        </Tile>
        <Tile label="Current streak">
          <span className="font-heading text-2xl font-bold tabular-nums">
            {week.currentStreak} {week.currentStreak === 1 ? "day" : "days"}
          </span>
          <span className="text-xs text-muted-foreground">Best: {week.longestStreak}</span>
        </Tile>
        <Tile label="Avg points · week">
          <span className="font-heading text-2xl font-bold tabular-nums">
            {week.averagePoints === undefined ? "–" : Math.round(week.averagePoints)}
          </span>
        </Tile>
        <Tile label="Results this week">
          <span className="font-heading text-2xl font-bold tabular-nums">
            {week.played} · {week.games} {week.games === 1 ? "game" : "games"}
          </span>
        </Tile>
      </div>

      {week.rating && (
        <Card
          id="parts-heading"
          title="Rating parts · this week"
          about={`From ${week.played} ${week.played === 1 ? "result" : "results"} · each part 0–2.375 · (sum ÷ 6) × 100`}
        >
          <div className="player" style={playerStyle(player.color)}>
            <RatingParts rating={week.rating} />
          </div>
        </Card>
      )}

      <Card
        id="trend-heading"
        title={`Rating, last ${WEEKS} weeks`}
        about="Each week's rating beside the group's."
      >
        <RatingTrend trend={ratingTrend(results, player.id, latest, WEEKS)} player={player} />
      </Card>

      <Card id="days-heading" title={`Avg points per day · ${WEEKS} weeks`}>
        <CalendarHeatmap
          values={perDay(theirs, points)}
          end={latest}
          weeks={WEEKS}
          color={player.color}
          label={`${player.name}'s average points per day`}
          describe={points.describe}
        />
      </Card>

      {records.length > 0 && (
        <section aria-labelledby="rivals-heading">
          <h2 id="rivals-heading" className="font-heading text-lg font-bold">
            Head-to-head
          </h2>
          <p className="text-xs text-muted-foreground">Won–lost–tied on the same puzzle.</p>
          <ul className="mt-2 divide-y rounded-2xl border bg-card">
            {records.map((pair) => {
              const opponent = players.get(pair.opponent);
              const played = pair.wins + pair.losses + pair.ties;
              return (
                <li key={pair.opponent} className="px-4 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="min-w-0 flex-1">
                      <PlayerName player={opponent} />
                    </span>
                    <span className="font-semibold tabular-nums">
                      <span aria-hidden="true">
                        {pair.wins}–{pair.losses}
                        {pair.ties > 0 && (
                          <span className="font-normal text-muted-foreground">–{pair.ties}</span>
                        )}
                      </span>
                      <span className="sr-only">
                        {pair.wins} won, {pair.losses} lost, {pair.ties} tied
                      </span>
                    </span>
                  </div>
                  <span
                    aria-hidden="true"
                    className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-muted"
                  >
                    <span
                      className="player bg-(--player)"
                      style={{
                        ...playerStyle(player.color),
                        width: `${(100 * pair.wins) / played}%`,
                      }}
                    />
                    <span
                      className="player bg-(--player)"
                      style={{
                        ...(opponent && playerStyle(opponent.color)),
                        width: `${(100 * pair.losses) / played}%`,
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {best.length > 0 && (
        <section aria-labelledby="best-heading">
          <h2 id="best-heading" className="font-heading text-lg font-bold">
            Best games
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {best.map((game) => (
              <li key={game.game}>
                <Link
                  href={`/game?id=${game.game}`}
                  className="flex items-baseline justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm hover:bg-muted"
                >
                  <span className="font-medium">{gameNames.get(game.game) ?? game.game}</span>
                  <span className="text-muted-foreground tabular-nums">
                    avg {Math.round(game.averagePoints)} points · #{game.place} of {game.of}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </Shell>
  );
}

/** One of the profile's stat tiles; the first, `strong`, in the ink color. */
function Tile({
  label,
  strong = false,
  children,
}: {
  label: string;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex flex-col gap-1 rounded-2xl border p-4 ${strong ? "bg-primary text-primary-foreground" : "bg-card"}`}
    >
      <span className={`text-xs ${strong ? "" : "text-muted-foreground"}`}>{label}</span>
      {children}
    </div>
  );
}

function Card({
  id,
  title,
  about,
  children,
}: {
  id: string;
  title: string;
  about?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-2xl border bg-card p-4">
      <h2 id={id} className="font-heading text-lg font-bold">
        {title}
      </h2>
      {about && <p className="text-xs text-muted-foreground">{about}</p>}
      <div className="mt-3">{children}</div>
    </section>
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
