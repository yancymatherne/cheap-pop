"use client";

import { count, formatDay, type IsoDate, type Player } from "@cheap-pop/core";
import { championTime, currentReign, daysHeld, reignDays, type Reign } from "@cheap-pop/stats";
import { RECENT_WEEKS } from "@/lib/activity";
import { recordValue } from "@/lib/records";
import { useReadySiteData } from "@/lib/site-data";
import { playerStyle } from "@/lib/player-color";
import { Avatar } from "../avatar";
import { CalendarHeatmap } from "../calendar-heatmap";
import { WhenReady } from "../data-view";
import { PageHeader } from "../page-header";
import { PlayerName } from "../player-name";
import { Section } from "../section";
import { Shell } from "../shell";
import { HonorLinks } from "../honor-links";
import { StatTile } from "../stat-tile";
import { PAGES } from "@/lib/pages";

/** The belt records, in the order they appear on the page. */
const BELT_RECORDS = ["longest-reign", "most-reigns", "most-days-as-champion"];

/** How a reign began: from whom the belt was won, or that it was vacant or never held. */
function howWon(reign: Reign, before: Reign | undefined, name: (id: string) => string) {
  if (!before) return "first champion";
  return before.lostTo === reign.player ? `beat ${name(before.player)}` : "won the vacant belt";
}

/** Who held the belt each day. */
function championDays(
  reigns: readonly Reign[],
  latest: IsoDate,
  players: ReadonlyMap<string, Player>,
): Map<IsoDate, Player> {
  const days = new Map<IsoDate, Player>();
  for (const reign of reigns) {
    const player = players.get(reign.player);
    if (!player) continue;
    for (const date of daysHeld(reign, latest)) {
      days.set(date, player);
    }
  }
  return days;
}

/**
 * The title belt (the Belt mockup): the champion, the belt records, each player's reigns and
 * days as champion, then the title history with every reign, last because it only grows.
 */
export function BeltPage() {
  return (
    <Shell>
      <HonorLinks />
      <WhenReady>
        <BeltContent />
      </WhenReady>
    </Shell>
  );
}

function BeltContent() {
  const { manifest, players, latest, reigns, contender, records } = useReadySiteData();
  const name = (id: string) => players.get(id)?.name ?? "Unknown";
  const reign = currentReign(reigns);
  const longest = Math.max(1, ...reigns.map((one) => reignDays(one, latest)));
  const champions = manifest.players
    .map((player) => Object.assign(championTime(reigns, player.id, latest), { player }))
    .toSorted((a, b) => b.days - a.days || b.reigns - a.reigns);
  const changes = reigns.filter((one) => one.lostTo).length;

  return (
    <>
      <PageHeader title={PAGES.belt.title} />

      <ChampionCard
        reign={reign}
        number={reign ? championTime(reigns, reign.player, latest).reigns : 0}
        player={reign && players.get(reign.player)}
        contender={contender ? players.get(contender) : undefined}
        latest={latest}
      />

      <AvatarMarks
        champion={reign && players.get(reign.player)}
        contender={contender ? players.get(contender) : undefined}
      />

      <Section id="belt-records-heading" title="Belt records">
        <div className="grid grid-cols-2 gap-3">
          {BELT_RECORDS.flatMap((id) => {
            const held = records.find(({ record }) => record.id === id);
            const holder = held?.holders.at(-1);
            return held && holder
              ? [
                  <StatTile
                    key={id}
                    label={held.record.label}
                    value={recordValue(held.record, holder.value)}
                    detail={name(holder.player)}
                  />,
                ]
              : [];
          })}
          <StatTile label="Title changes" value={String(changes)} detail="in all" />
        </div>
      </Section>

      <Section id="champions-heading" title="Champions">
        <ul className="divide-y rounded-2xl border bg-card">
          {champions.map(({ player, reigns: held, days }) => (
            <li key={player.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <div className="min-w-0 flex-1">
                <PlayerName player={player} />
              </div>
              <span className="text-muted-foreground tabular-nums">
                {held > 0 ? `${count(held, "reign")} · ${count(days, "day")}` : "Never held it"}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="calendar-heading" title="Champion calendar" about="Who held the belt each day.">
        <CalendarHeatmap
          named={championDays(reigns, latest, players)}
          unnamed="no champion"
          end={latest}
          weeks={RECENT_WEEKS}
          label="The champion each day"
        />
      </Section>

      <Section id="history-heading" title="Title history" aside={count(reigns.length, "reign")}>
        <ol className="divide-y rounded-2xl border bg-card">
          {reigns
            .map((one, index) => ({ one, before: reigns[index - 1] }))
            .toReversed()
            .map(({ one, before }) => {
              const player = players.get(one.player);
              const days = reignDays(one, latest);
              const span = !one.to
                ? `${formatDay(one.from, latest)} – now · current`
                : one.to === one.from
                  ? formatDay(one.from, latest)
                  : `${formatDay(one.from, latest)} – ${formatDay(one.to, latest)}`;
              return (
                <li key={one.from} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <PlayerName player={player} />
                    <p className="text-xs text-muted-foreground">{span}</p>
                    <div
                      aria-hidden="true"
                      className="player mt-1 h-1.5 rounded-full bg-(--player)"
                      style={{
                        ...(player && playerStyle(player.color)),
                        width: `${Math.max(4, (100 * days) / longest)}%`,
                      }}
                    />
                  </div>
                  <div className="text-right">
                    <p className="font-heading text-base font-bold tabular-nums">
                      {count(days, "day")}
                    </p>
                    <p className="text-xs text-muted-foreground">{howWon(one, before, name)}</p>
                  </div>
                </li>
              );
            })}
        </ol>
      </Section>
    </>
  );
}

/** The champion in a dark card under a belt, or a vacant belt; the contender under them. */
function ChampionCard({
  reign,
  number,
  player,
  contender,
  latest,
}: {
  reign: Reign | undefined;
  /** Which of the champion's reigns this is. */
  number: number;
  player: Player | undefined;
  contender: Player | undefined;
  latest: IsoDate;
}) {
  return (
    <section
      aria-label="Champion"
      className="dark flex flex-col items-center gap-2 rounded-3xl border bg-card px-4 py-6 text-center text-foreground"
    >
      <BeltArt />
      {reign && player ? (
        <>
          <p className="text-sm font-medium text-[#E9C54A]">Your champion</p>
          <div className="flex items-center gap-3">
            <Avatar player={player} size={48} />
            <span className="font-heading text-3xl font-bold">{player.name}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Day {reignDays(reign, latest)} of reign {number}
          </p>
        </>
      ) : (
        <p className="font-heading text-2xl font-bold">The belt is vacant</p>
      )}
      {contender && (
        <p className="flex flex-wrap items-center justify-center gap-x-2 text-sm text-muted-foreground">
          Number one contender: <PlayerName player={contender} />
        </p>
      )}
    </section>
  );
}

/**
 * What the marks on the champion's and the contender's avatars mean, shown on the players who
 * wear them now. The contender's "#1" is their place in line for the belt, not on a leaderboard.
 */
function AvatarMarks({
  champion,
  contender,
}: {
  champion: Player | undefined;
  contender: Player | undefined;
}) {
  const marks = [
    champion && { player: champion, about: "The gold strap: the current champion." },
    contender && {
      player: contender,
      about: "#1: the number one contender, next in line for the belt. Not first on a leaderboard.",
    },
  ].filter((mark) => mark !== undefined);
  if (marks.length === 0) return null;
  return (
    <Section
      id="avatar-marks-heading"
      title="Avatar marks"
      about="Wherever a player shows on the site, their avatar says where they stand."
    >
      <ul className="flex flex-col gap-3 text-sm">
        {marks.map(({ player, about }) => (
          <li key={player.id} className="flex items-center gap-3">
            <Avatar player={player} size={32} />
            <span>{about}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** A title belt: a strap with side plates and a starred center plate. */
function BeltArt() {
  return (
    <svg viewBox="0 0 300 90" aria-hidden="true" className="w-full max-w-xs">
      <rect x="0" y="32" width="300" height="26" rx="4" fill="#3a2a12" />
      <rect x="0" y="36" width="300" height="2" fill="#6B5208" />
      <rect x="0" y="52" width="300" height="2" fill="#6B5208" />
      <rect
        x="40"
        y="27"
        width="36"
        height="36"
        rx="7"
        fill="#C9A227"
        stroke="#6B5208"
        strokeWidth="2"
      />
      <rect
        x="224"
        y="27"
        width="36"
        height="36"
        rx="7"
        fill="#C9A227"
        stroke="#6B5208"
        strokeWidth="2"
      />
      <rect
        x="95"
        y="3"
        width="110"
        height="84"
        rx="18"
        fill="#E9C54A"
        stroke="#6B5208"
        strokeWidth="3"
      />
      <rect
        x="107"
        y="15"
        width="86"
        height="60"
        rx="11"
        fill="none"
        stroke="#6B5208"
        strokeWidth="2"
      />
      <path
        d="M150,24 l7.6,15.4 17,2.5 -12.3,12 2.9,16.9 -15.2,-8 -15.2,8 2.9,-16.9 -12.3,-12 17,-2.5z"
        fill="#6B5208"
      />
    </svg>
  );
}
