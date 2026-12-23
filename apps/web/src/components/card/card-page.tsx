"use client";

import Link from "next/link";
import { count, formatDay, formatMonth, type IsoDate, type Player } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { RECENT_DAYS, theCard, type CardGame } from "@/lib/card";
import { isToday } from "@/lib/games";
import { Avatar } from "../avatar";
import { useReadySiteData } from "@/lib/site-data";
import { WhenReady } from "../data-view";
import { PlayLink } from "../play-link";
import { Shell } from "../shell";
import { LinkCard } from "../link-card";
import { PageHeader } from "../page-header";
import { PAGES, gameHref } from "@/lib/pages";

type Game = Manifest["games"][number];

/**
 * The Card: a play link for every game, the busiest first, with who has played on the latest
 * day. A game nobody plays any more sinks to the bottom, saying when it was last played.
 */
export function CardPage() {
  return (
    <Shell>
      <WhenReady>
        <CardContent />
      </WhenReady>
    </Shell>
  );
}

function CardContent() {
  const { results, latest, games, manifest } = useReadySiteData();
  const cardGames = theCard([...games.values()], manifest.players, results, latest);

  return (
    <>
      <PageHeader
        title={PAGES.card.title}
        subtitle={`${formatDay(latest, latest)} · ${count(cardGames.length, "game")} on the card`}
      />

      <ul className="flex flex-col gap-2">
        {cardGames.map((cardGame) => (
          <CardRow key={cardGame.game.id} {...cardGame} latest={latest} />
        ))}
      </ul>

      <LinkCard page={PAGES.riseAndFall} detail="Games over time" />
    </>
  );
}

/**
 * One game on the card: who has played it on the latest day, then how much it has been played
 * lately, each labelled, since they cover different spans. The whole row opens the game's page;
 * Play opens the game itself.
 */
function CardRow({
  game,
  recent,
  last,
  played,
  latest,
}: CardGame<Game, Player> & {
  /** The latest day in the data, which `played` is about. */
  latest: IsoDate;
}) {
  // The visitor's today, or the date once that day has passed.
  const today = isToday(latest);
  const date = formatDay(latest, latest);
  return (
    <li className="relative flex items-center gap-3 rounded-xl border bg-card p-3 hover:bg-muted/50">
      <div className="min-w-0 flex-1">
        <GameLink game={game} />
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
          {played.length > 0 ? (
            <>
              <span aria-hidden="true">{today ? "Today" : date}:</span>
              <span className="flex -space-x-1">
                {played.map((player) => (
                  <Avatar key={player.id} player={player} />
                ))}
              </span>
              <span className="sr-only">
                {`Played ${today ? "today" : `on ${date}`}: ${played.map((player) => player.name).join(", ")}.`}
              </span>
            </>
          ) : (
            <span>{today ? "Nobody yet today" : `Nobody on ${date}`}</span>
          )}
          {/* Its own line on a phone, where it would not fit beside the avatars; beside them, after a dot, where it does. */}
          <span className="basis-full sm:basis-auto">
            <span aria-hidden="true" className="hidden sm:inline">
              ·{" "}
            </span>
            {recent > 0
              ? `${count(recent, "result")} in ${RECENT_DAYS} days`
              : last
                ? `Last played ${formatMonth(last, { year: true })}`
                : "Not played yet"}
          </span>
        </p>
      </div>
      <PlayLink game={game} className="relative" />
    </li>
  );
}

/** The game's name, linking to its page; the link covers its whole row. */
function GameLink({ game }: { game: Game }) {
  return (
    <Link href={gameHref(game.id)} className="font-semibold after:absolute after:inset-0">
      {game.name}
    </Link>
  );
}
