import type { Game, Player, Result } from "@cheap-pop/core";
import Link from "next/link";
import { formatDay, puzzleNumber } from "@/lib/games";
import { playerStyle } from "@/lib/player-color";
import { Section } from "../section";

const LATEST = 6;

/** The newest results across every game, each opening its game's page. */
export function LatestResults({
  results,
  players,
  games,
}: {
  results: readonly Result[];
  players: ReadonlyMap<string, Player>;
  games: ReadonlyMap<string, Game>;
}) {
  const latest = results.toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, LATEST);
  return (
    <Section id="latest-heading" title="Latest results">
      <ul className="flex flex-col gap-2">
        {latest.map((result) => {
          const player = players.get(result.player);
          const game = games.get(result.game);
          const number = puzzleNumber(result.puzzle);
          return (
            <li key={`${result.game}|${result.puzzle}|${result.player}`}>
              <Link
                href={{ pathname: "/game", query: { id: result.game } }}
                className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 hover:bg-muted/50"
              >
                <span
                  aria-hidden="true"
                  className="player h-9 w-2 shrink-0 rounded-full bg-(--player)"
                  style={player && playerStyle(player.color)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {player?.name ?? "Unknown"} · {game?.name ?? result.game}
                    {number && ` ${number}`}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {result.raw} · {formatDay(result.date)}
                  </span>
                </span>
                <span className="font-heading text-base font-bold tabular-nums">
                  {Math.round(result.points)}
                  <span className="sr-only"> points</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
