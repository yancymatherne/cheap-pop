"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getGame, splitEmoji } from "@cheap-pop/games";
import type { Round } from "@cheap-pop/core";
import { useData } from "@/lib/data/use-data";
import { formatDay } from "@/lib/games";
import { POINTS, leaderboard, type Scale } from "@/lib/leaderboard";
import { Notice, loadSiteData, pendingView } from "./data-view";
import { PlayerName } from "./player-name";
import { RoundChart } from "./round-chart";

const RECENT = 20;

/**
 * How a game's page ranks: on the game's own score (GeoSports out of 1,000, a Wordle's
 * guesses), in the game's own direction. A game this build does not know falls back to
 * points, 0 to 100.
 */
function scaleOf(id: string): { scale: Scale; caption: string } {
  const def = getGame(id);
  if (!def) return { scale: POINTS, caption: "Average points out of 100" };
  const { label, max } = def.score;
  return {
    scale: { of: (result) => def.score.of(result), better: def.better },
    caption:
      `Average ${label}${max === undefined ? "" : ` out of ${max.toLocaleString("en-US")}`}` +
      (def.better === "lower" ? ". Lower is better" : ""),
  };
}

const formatAverage = (value: number | undefined) =>
  value === undefined
    ? "–"
    : value.toLocaleString("en-US", { maximumFractionDigits: value < 100 ? 1 : 0 });

/**
 * A basic page for any game: its leaderboard and latest results, straight from the
 * published data. Every new game is checked here; the full game screen grows from it.
 */
export function GamePage() {
  const id = useSearchParams().get("id") ?? "";
  const state = useData(loadSiteData);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell>{pending}</Shell>;

  const { manifest } = state.data;
  const game = manifest.games.find((candidate) => candidate.id === id);
  if (!game) {
    return (
      <Shell>
        <Notice title="Game not found">
          There is no game called “{id}”.{" "}
          <Link href="/card" className="underline underline-offset-2">
            See all games
          </Link>
          .
        </Notice>
      </Shell>
    );
  }

  const results = state.data.results.filter((result) => result.game === game.id);
  const players = new Map(manifest.players.map((player) => [player.id, player]));
  const { scale, caption } = scaleOf(game.id);
  const roundsView = getGame(game.id)?.rounds;
  const withRounds = results.filter((result) => (result.rounds?.length ?? 0) > 0);
  const roundPlayers = manifest.players
    .filter((player) => withRounds.some((result) => result.player === player.id))
    .toSorted((a, b) => a.name.localeCompare(b.name));
  const standings = leaderboard(results, manifest.players, scale);
  const recent = results.toReversed().slice(0, RECENT);
  // The result column is as wide as its longest entry, so the round detail beside it lines up.
  const rawWidth = `${Math.max(0, ...recent.map((result) => result.raw.length))}ch`;

  return (
    <Shell>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{game.name}</h1>
        <p className="text-sm text-muted-foreground">
          <a
            href={game.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Play {game.name}
            <span aria-hidden="true"> ↗</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </header>

      {results.length === 0 ? (
        <Notice title="No results yet">Nobody has posted a {game.name} result so far.</Notice>
      ) : (
        <>
          <section aria-labelledby="leaderboard-heading">
            <h2 id="leaderboard-heading" className="text-lg font-semibold">
              Leaderboard
            </h2>
            <p className="text-sm text-muted-foreground">
              {caption}, all time. Best is the result as it was shared.
            </p>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th scope="col" className="w-8 py-2 font-normal">
                    #
                  </th>
                  <th scope="col" className="w-full py-2 font-normal">
                    Player
                  </th>
                  <th scope="col" className="py-2 pl-3 text-right font-normal">
                    Played
                  </th>
                  {/* The widest column, so it gives way to names on a narrow screen. */}
                  <th scope="col" className="hidden py-2 pl-3 text-right font-normal sm:table-cell">
                    Best
                  </th>
                  <th scope="col" className="py-2 pl-3 text-right font-normal">
                    Average
                  </th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row) => (
                  <tr key={row.player.id} className="border-b last:border-0">
                    <td className="py-2 pr-2 text-muted-foreground tabular-nums">{row.place}</td>
                    <td className="w-full max-w-0 py-2 font-medium">
                      <PlayerName player={row.player} />
                    </td>
                    <td className="py-2 pl-3 text-right tabular-nums">{row.played}</td>
                    <td className="hidden py-2 pl-3 text-right whitespace-nowrap tabular-nums sm:table-cell">
                      {row.best.raw}
                    </td>
                    <td className="py-2 pl-3 text-right font-semibold tabular-nums">
                      {formatAverage(row.average)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {roundsView && withRounds.length > 0 && (
            <RoundChart results={withRounds} view={roundsView} players={roundPlayers} />
          )}

          <section aria-labelledby="recent-heading">
            <h2 id="recent-heading" className="text-lg font-semibold">
              Recent results
            </h2>
            <ul className="mt-3 divide-y text-sm">
              {recent.map((result) => (
                <li
                  key={`${result.puzzle}|${result.player}`}
                  className="flex items-center gap-3 py-2"
                >
                  <span className="w-14 shrink-0 text-muted-foreground">
                    {formatDay(result.date)}
                  </span>
                  <span className="min-w-0 flex-1 font-medium">
                    <PlayerName player={players.get(result.player)} />
                  </span>
                  {/* Round detail, the first thing to go on a narrow screen. */}
                  <span className="hidden shrink-0 sm:inline" aria-hidden="true">
                    <RoundDetail rounds={result.rounds} />
                  </span>
                  <span
                    className="shrink-0 text-right whitespace-nowrap tabular-nums"
                    style={{ minWidth: rawWidth }}
                  >
                    {result.raw}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full flex-1 max-w-xl flex-col gap-6 p-4 sm:p-6">
      <nav className="text-sm">
        <Link href="/card" className="text-muted-foreground underline-offset-2 hover:underline">
          ← The Card
        </Link>
      </nav>
      {children}
    </main>
  );
}

/**
 * A result's rounds, left to right. A round with a score shows the score, its emoji on
 * hover. A round shared as a row of squares, as in Connections, shows its one colour, or a
 * muted ✕ when the row is mixed: a mistake. Otherwise each round is its emoji.
 */
function RoundDetail({ rounds }: { rounds: readonly Round[] | undefined }) {
  if (!rounds?.length) return null;
  // A round is its position: the list is fixed and never reordered, hence index keys.
  if (rounds.some((round) => round.value !== undefined)) {
    return (
      <span className="flex gap-1 text-muted-foreground tabular-nums">
        {rounds.map((round, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <span key={i} title={round.tier} className="w-7 text-right">
            {round.value ?? round.tier}
          </span>
        ))}
      </span>
    );
  }
  const rows = rounds.map((round) => splitEmoji(round.tier ?? ""));
  if (rows.some((row) => row.length > 1)) {
    return (
      <span className="flex items-center gap-0.5">
        {rows.map((row, i) =>
          row.every((cell) => cell === row[0]) ? (
            // oxlint-disable-next-line react/no-array-index-key
            <span key={i}>{row[0]}</span>
          ) : (
            // oxlint-disable-next-line react/no-array-index-key
            <span key={i} className="w-[1.25em] text-center text-muted-foreground">
              ✕
            </span>
          ),
        )}
      </span>
    );
  }
  return <span className="tracking-tight">{rounds.map((round) => round.tier).join("")}</span>;
}
