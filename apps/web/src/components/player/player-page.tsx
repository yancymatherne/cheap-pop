"use client";

import { byId, count, formatDay } from "@cheap-pop/core";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useData } from "@/lib/data/use-data";
import { gameHref } from "@/lib/games";
import { findPlayer, playerHref } from "@/lib/players";
import { MOST_PER_PART, championTime, currentReign, latestDate, reignDays } from "@cheap-pop/stats";
import { reigns } from "@/lib/belt";
import { MEASURES, RECENT_WEEKS, perDay } from "@/lib/activity";
import { formatRating } from "@/lib/boards";
import { playerStyle } from "@/lib/player-color";
import { usePageTitle } from "@/lib/use-page-title";
import { playerAwards } from "@/lib/awards";
import { bestGames, profileWeek, ratingTrend, rivals } from "@/lib/profile";
import { Avatar } from "../avatar";
import { CalendarHeatmap } from "../calendar-heatmap";
import { Delta } from "../delta";
import { Notice, loadSiteData, pendingView } from "../data-view";
import { PlayerName } from "../player-name";
import { RatingParts } from "./rating-parts";
import { RatingTrend } from "./rating-trend";
import { Shell } from "../shell";
import { LatestResults } from "../latest-results";
import { Section } from "../section";
import { StatTile, StatTileText, statTile } from "../stat-tile";
import { PageHeader } from "../page-header";

const TO_PLAYERS = { href: "/players", label: "Players" };

/**
 * A player's page, found by any slug they have had. An old slug, or a merged player's, is
 * swapped in the address bar for the current one. The profile (research/05, the Player mockup):
 * this week's tiles and rating parts, the rating trend, average points per day, head-to-head,
 * best games and badges.
 */
export function PlayerPage() {
  const slug = useSearchParams().get("p") ?? "";
  const router = useRouter();
  const state = useData(loadSiteData);
  const player =
    state.status === "ready" ? findPlayer(state.data.manifest.players, slug) : undefined;
  const current = player?.slugs[0];
  usePageTitle(player?.name);

  useEffect(() => {
    if (player && current !== slug) router.replace(playerHref(player));
  }, [player, current, slug, router]);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_PLAYERS}>{pending}</Shell>;
  if (!player) {
    return (
      <Shell back={TO_PLAYERS}>
        <Notice title={slug ? "Player not found" : "No player chosen"}>
          {slug && `There is no player called “${slug}”. `}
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
  const gamesPlayed = new Set(theirs.map((result) => result.game)).size;
  const first = theirs.map((result) => result.date).toSorted()[0];
  const week = profileWeek(results, player.id, latest);
  const players = byId(manifest.players);
  const games = byId(manifest.games);
  const points = MEASURES.find((measure) => measure.id === "points")!;
  const best = bestGames(results, player.id, manifest.players).slice(0, 3);
  const matchups = rivals(results, player.id);
  const awards = playerAwards(results, manifest, player.id);
  const history = reigns(results);
  const time = championTime(history, player.id, latest);
  const champion = currentReign(history);
  const reign = champion?.player === player.id ? champion : undefined;

  return (
    <Shell back={TO_PLAYERS}>
      <PageHeader
        title={player.name}
        avatar={<Avatar player={player} size={64} champion={reign !== undefined} />}
        subtitle={
          count(theirs.length, "result") +
          (first ? ` since ${formatDay(first, latest)}` : "") +
          ` · ${count(gamesPlayed, "game")}`
        }
      />

      <div className="grid grid-cols-2 gap-3">
        <StatTile
          label="Puzzler Rating · week"
          value={week.rating ? formatRating(week.rating.rating) : "–"}
          detail={
            // The tile's own color: the arrow's blue and orange do not read on its fill.
            <Delta
              delta={week.change}
              format={formatRating}
              period="week"
              visibleSince
              className="text-inherit"
            />
          }
          strong
        />
        <StatTile
          label="Current streak"
          value={count(week.currentStreak, "day")}
          detail={`Best: ${week.longestStreak}`}
        />
        <StatTile
          label="Avg points · week"
          value={week.averagePoints === undefined ? "–" : `${Math.round(week.averagePoints)}`}
        />
        <StatTile
          label="Results this week"
          value={`${week.played} · ${count(week.games, "game")}`}
        />
        <div className={statTile(false, "col-span-2")}>
          <StatTileText
            label="Title belt"
            value={
              reign ? "Champion" : time.reigns > 0 ? count(time.reigns, "reign") : "Never held it"
            }
            detail={
              reign
                ? `Day ${reignDays(reign, latest)} of reign ${time.reigns} · ${count(time.days, "day")} as champion in all`
                : time.reigns > 0
                  ? `${count(time.days, "day")} as champion`
                  : undefined
            }
          />
        </div>
      </div>

      {week.rating && (
        <Section
          boxed
          id="parts-heading"
          title="Rating parts · this week"
          about={`From ${count(week.played, "result")} · each part 0–${MOST_PER_PART} · (sum ÷ 6) × 100`}
        >
          <div className="player" style={playerStyle(player.color)}>
            <RatingParts rating={week.rating} />
          </div>
        </Section>
      )}

      <Section
        boxed
        id="trend-heading"
        title={`Rating, last ${RECENT_WEEKS} weeks`}
        about="Each week's rating beside the group's."
      >
        <RatingTrend
          trend={ratingTrend(results, player.id, latest, RECENT_WEEKS)}
          player={player}
        />
      </Section>

      <Section boxed id="days-heading" title={`Avg points per day · ${RECENT_WEEKS} weeks`}>
        <CalendarHeatmap
          values={perDay(theirs, points)}
          end={latest}
          weeks={RECENT_WEEKS}
          color={player.color}
          label={`${player.name}'s average points per day`}
          describe={points.describe}
        />
      </Section>

      {matchups.length > 0 && (
        <Section id="rivals-heading" title="Head-to-head" about="Won–lost–tied on the same puzzle.">
          <ul className="divide-y rounded-2xl border bg-card">
            {matchups.map((pair) => {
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
        </Section>
      )}

      {best.length > 0 && (
        <Section id="best-heading" title="Best games">
          <ul className="flex flex-col gap-2">
            {best.map((game) => (
              <li key={game.game}>
                <Link
                  href={gameHref(game.game)}
                  className="flex items-baseline justify-between gap-3 rounded-xl border bg-card px-4 py-3 text-sm hover:bg-muted"
                >
                  <span className="font-medium">{games.get(game.game)?.name ?? game.game}</span>
                  <span className="text-muted-foreground tabular-nums">
                    avg {Math.round(game.averagePoints)} points · #{game.place} of {game.of}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {awards.length > 0 && (
        <Section
          id="badges-heading"
          title="Badges"
          about="Newest first, with the day each was earned."
        >
          <ul className="divide-y rounded-2xl border bg-card">
            {awards.map((award) => (
              <li
                key={`${award.badge}|${award.tier ?? 0}|${award.earnedOn}`}
                className="flex items-baseline gap-3 px-4 py-3 text-sm"
              >
                <span aria-hidden="true">{award.definition.icon}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{award.title}</span>
                  {award.detail && <span className="text-muted-foreground"> · {award.detail}</span>}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {formatDay(award.earnedOn, latest)}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <LatestResults results={theirs} players={players} games={games} latest={latest} />
    </Shell>
  );
}
