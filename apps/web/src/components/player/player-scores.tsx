"use client";

import { count, type Player, type Result } from "@cheap-pop/core";
import { earliestDate, inPeriod, periodKey, periodLabel, type Period } from "@cheap-pop/stats";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { periodFromAddress } from "@/lib/period-address";
import { puzzleNumber } from "@/lib/games";
import { gameHref, playerHref } from "@/lib/pages";
import { gameScores, type GameScores } from "@/lib/profile";
import { useReadySiteData } from "@/lib/data/site-data";
import { Notice } from "../data-view";
import { PeriodChooser } from "../period-picker";
import { Section } from "../section";

/**
 * A player's scores in a day, week, month or all time, the week by default: each game they
 * played, with that day's score, or for a longer period a summary of its results. The period is
 * kept in the address, as the feud page keeps its, so a view can be shared. Each game opens its page.
 */
export function PlayerScores({ player, results }: { player: Player; results: readonly Result[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const { latest, gameName } = useReadySiteData();
  const { period, key } = periodFromAddress(params, latest, "week");
  const show = (chosen: Period, at: string) => {
    // The latest week is the address without a period, so it moves on as days pass.
    const current = at === periodKey(chosen, latest);
    const view =
      chosen === "week" && current
        ? ""
        : `&period=${chosen}${current || chosen === "all" ? "" : `&at=${at}`}`;
    router.replace(`${playerHref(player)}${view}`, { scroll: false });
  };
  const games = gameScores(period === "all" ? results : inPeriod(results, period, key), gameName);

  return (
    <Section id="scores-heading" title="Scores">
      <PeriodChooser
        period={period}
        at={key}
        first={earliestDate(results)}
        latest={latest}
        onShow={show}
      />
      {games.length === 0 ? (
        <Notice title="No results">
          {player.name} has no results{" "}
          {period === "all" ? "yet" : `in ${periodLabel(period, key, latest)}`}.
        </Notice>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {games.map((game) => (
            <GameScoreRow
              key={game.game}
              game={game}
              name={gameName(game.game)}
              oneDay={period === "day"}
            />
          ))}
        </ul>
      )}
    </Section>
  );
}

/**
 * A game's line: for a day, its score and points; for longer, its results, any not solved and
 * its best, with the average points.
 */
function GameScoreRow({ game, name, oneDay }: { game: GameScores; name: string; oneDay: boolean }) {
  const [only] = game.results;
  const number = oneDay && only && puzzleNumber(only.puzzle);
  // Solves only when some failed; the best's date is on the game's page.
  const solved =
    game.solved < game.results.length ? ` · ${game.solved} of ${game.results.length} solved` : "";
  const detail =
    oneDay && only
      ? only.raw
      : `${count(game.results.length, "result")}${solved} · best ${game.best.raw}`;
  return (
    <li>
      <Link
        href={gameHref(game.game)}
        className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {name}
            {number && ` ${number}`}
          </span>
          <span className="block truncate text-xs text-muted-foreground">{detail}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block font-heading text-base font-bold tabular-nums">
            {Math.round(oneDay && only ? only.points : game.averagePoints)}
          </span>
          <span className="block text-xs text-muted-foreground">
            {oneDay ? "points" : "avg points"}
          </span>
        </span>
      </Link>
    </li>
  );
}
