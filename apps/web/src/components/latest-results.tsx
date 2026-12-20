import { formatDay, type Game, type IsoDate, type Player, type Result } from "@cheap-pop/core";
import Link from "next/link";
import { gameHref, puzzleNumber } from "@/lib/games";
import { playerStyle } from "@/lib/player-color";
import { playerHref } from "@/lib/players";
import { Section } from "./section";

const LATEST = 6;

/**
 * The newest of `results`, as shared: an audit trail of what the numbers above were built
 * from, at the bottom of Home, a player's page (their results) and a game's page (its
 * results). Each opens its game's page, or on a game's page its player's.
 */
export function LatestResults({
  results,
  players,
  games,
  latest,
  opens = "game",
}: {
  /** The results to pick from, already filtered to the page. */
  results: readonly Result[];
  players: ReadonlyMap<string, Player>;
  games: ReadonlyMap<string, Game>;
  /** The newest date in all the data, for how dates read. */
  latest: IsoDate;
  opens?: "game" | "player";
}) {
  const shown = results.toSorted((a, b) => b.date.localeCompare(a.date)).slice(0, LATEST);
  if (shown.length === 0) return null;
  return (
    <Section id="latest-results-heading" title="Latest results">
      <ul className="flex flex-col gap-2">
        {shown.map((result) => {
          const player = players.get(result.player);
          const game = games.get(result.game);
          const number = puzzleNumber(result.puzzle);
          return (
            <li key={`${result.game}|${result.puzzle}|${result.player}`}>
              <Link
                href={opens === "player" && player ? playerHref(player) : gameHref(result.game)}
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
                    {result.raw} · {formatDay(result.date, latest)}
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
