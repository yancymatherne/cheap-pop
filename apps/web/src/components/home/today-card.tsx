import { cn } from "cn";
import { count, formatDay, listed, type Player, type Result } from "@cheap-pop/core";
import {
  TITLE_MATCH_MINIMUM,
  type BattleRoyal,
  type TitleDefense,
  type TitleMatch,
} from "@cheap-pop/stats";
import { dayLeaders } from "@/lib/day-leaders";
import { withHalf } from "@/lib/format";
import { isToday } from "@/lib/games";
import { useReadySiteData } from "@/lib/site-data";
import { Avatar } from "../avatar";
import { FeudLink } from "../feud/feud-link";
import { HeadlineCard } from "../headline-card";

/**
 * The latest puzzle day as a show's lineup: who leads on puzzles won, then the main event,
 * tonight's title defense or a battle royal for a vacant belt, then the undercard, everyone else with how many results they have
 * posted. Called "Today" when that day is the visitor's today.
 */
export function TodayCard({ results, date }: { results: readonly Result[]; date: string }) {
  const { manifest, players, main: event } = useReadySiteData();
  const day = results.filter((result) => result.date === date);
  const byPlayer = Map.groupBy(day, (result) => result.player);
  const leaders = dayLeaders(day);
  const today = isToday(date);
  const name = (player: string) => players.get(player)?.name ?? "Unknown";
  const [only] = byPlayer.keys();
  // Leading means ahead of someone on a shared puzzle; before that, who has posted.
  const headline = leaders
    ? `${listed(leaders.players.map(name))} ${leaders.players.length > 1 ? "lead" : "leads"}`
    : byPlayer.size > 1
      ? `${byPlayer.size} players have posted`
      : only && (today ? `Only ${name(only)} has posted so far` : `Only ${name(only)} posted`);
  const won = leaders && `${withHalf(leaders.won)} ${leaders.won > 1 ? "puzzles" : "puzzle"} won`;
  const detail = leaders
    ? leaders.players.length > 1
      ? `${won} each`
      : `${won} · ${count(byPlayer.get(leaders.players[0] ?? "")?.length ?? 0, "result")}`
    : byPlayer.size > 1
      ? "no puzzle shared yet"
      : only && count(byPlayer.get(only)?.length ?? 0, "result");
  // Someone who has not posted may still post today; an earlier day is over.
  const absent = today ? "not yet" : "no results";
  const posted = (player: Player) => {
    const played = byPlayer.get(player.id)?.length;
    return played ? count(played, "result") : absent;
  };

  // The main event only for the day it is about: the newest day in the data.
  const main = event?.date === date ? event : undefined;
  const inMainEvent = new Set(
    !main
      ? []
      : main.kind === "battle royal"
        ? manifest.players.map((player) => player.id)
        : [main.champion, ...main.matches.map((match) => match.challenger)],
  );
  // The undercard: posted first, most results first; everyone else after, quieter.
  const byResults = (a: Player, b: Player) =>
    (byPlayer.get(b.id)?.length ?? 0) - (byPlayer.get(a.id)?.length ?? 0);
  const undercard = manifest.players
    .filter((player) => !inMainEvent.has(player.id))
    .toSorted(byResults);
  // In a battle royal everyone is in: those without a match yet, after the standings.
  const ranked = new Set(main?.kind === "battle royal" ? main.standings.map((s) => s.player) : []);
  const unranked = manifest.players
    .filter((player) => !ranked.has(player.id))
    .toSorted(byResults)
    .map((player) => ({ player, status: byPlayer.has(player.id) ? "no match yet" : absent }));

  return (
    <HeadlineCard
      id="today-heading"
      title={`${today ? "Today" : "Latest day"} · puzzles for ${formatDay(date, date)}`}
    >
      {headline && (
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-heading text-2xl font-bold">{headline}</span>
          <span className="text-sm opacity-70">{detail}</span>
        </p>
      )}

      {main?.kind === "title defense" && <Defense defense={main} />}
      {main?.kind === "battle royal" && <Royal royal={main} unranked={unranked} />}

      {undercard.length > 0 && (
        <>
          <h3 className="mt-4 text-xs tracking-wide uppercase opacity-70">
            {main ? "Undercard" : "Who's posted"}
          </h3>
          <ul className="mt-1 divide-y divide-background/15 text-sm dark:divide-foreground/15">
            {undercard.map((player) => (
              <li key={player.id} className="flex items-center gap-2 py-1.5">
                <Avatar player={player} />
                <span className="min-w-0 flex-1 truncate">{player.name}</span>
                {/* Who has not posted is quieter, not faded: fading took the text under 4.5:1. */}
                <span className={cn("text-xs", !byPlayer.has(player.id) && "opacity-75")}>
                  {posted(player)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </HeadlineCard>
  );
}

/** The main event with a champion: each title match, or why there is none yet. */
function Defense({ defense }: { defense: TitleDefense }) {
  const { players } = useReadySiteData();
  const champion = players.get(defense.champion);
  if (!champion) return null;
  return (
    <>
      <h3 className="mt-4 text-xs tracking-wide uppercase opacity-70">Main event · title match</h3>
      {defense.matches.length > 0 ? (
        <ul className="mt-2 space-y-2">
          {defense.matches.map((match) => (
            <MainEventMatch
              key={match.challenger}
              champion={champion}
              challenger={players.get(match.challenger)}
              match={match}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-2 flex items-center gap-2 text-sm">
          <Avatar player={champion} />
          {defense.posted
            ? `${champion.name} awaits a challenger: ${TITLE_MATCH_MINIMUM} shared puzzles make a match.`
            : `${champion.name} hasn't posted yet.`}
        </p>
      )}
    </>
  );
}

/** "+2", "0" or "−2": a net count with its sign. */
const signed = (net: number) => (net > 0 ? `+${net}` : net < 0 ? `−${-net}` : "0");

/** The main event for a vacant belt: everyone, ranked by puzzles won minus lost, and who would take it. */
function Royal({
  royal,
  unranked,
}: {
  royal: BattleRoyal;
  /** Everyone else, each with why they are not ranked: no match yet, or no results. */
  unranked: readonly { player: Player; status: string }[];
}) {
  const { players } = useReadySiteData();
  const leader = royal.leader && players.get(royal.leader);
  return (
    <>
      <h3 className="mt-4 text-xs tracking-wide uppercase opacity-70">
        Main event · battle royal for the vacant belt
      </h3>
      <div className="mt-2 rounded-xl bg-background/10 p-3 text-sm dark:bg-foreground/10">
        {royal.standings.length > 0 ? (
          <>
            <p id="royal-net" className="mb-1 text-right text-xs opacity-70">
              puzzles won minus lost
            </p>
            <ol aria-describedby="royal-net" className="space-y-1.5">
              {royal.standings.map((standing) => {
                const player = players.get(standing.player);
                return (
                  <li key={standing.player} className="flex items-center gap-2">
                    {player && <Avatar player={player} />}
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {player?.name ?? "Unknown"}
                    </span>
                    <span className="font-heading font-bold tabular-nums">
                      {signed(standing.won - standing.lost)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        ) : (
          <p>{`No matches yet: ${TITLE_MATCH_MINIMUM} shared puzzles make one.`}</p>
        )}
        {unranked.length > 0 && (
          <ul className="mt-1.5 space-y-1.5">
            {unranked.map(({ player, status }) => (
              <li key={player.id} className="flex items-center gap-2">
                <Avatar player={player} />
                <span className="min-w-0 flex-1 truncate">{player.name}</span>
                <span className="text-xs opacity-75">{status}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs opacity-70">
          {leader
            ? `${leader.name} takes the belt if the day ends now.`
            : royal.standings.length > 0
              ? "Tied at the top: nobody takes the belt yet."
              : "The day's best takes the belt."}
        </p>
      </div>
    </>
  );
}

/** One title match: the champ's puzzles won against the challenger's, and who is ahead. */
function MainEventMatch({
  champion,
  challenger,
  match,
}: {
  champion: Player;
  challenger: Player | undefined;
  match: TitleMatch;
}) {
  const state =
    match.won > match.lost ? "title in danger" : match.won === match.lost ? "level" : "champ ahead";
  return (
    // The whole card opens the two's feud on this day, the newest, which the feud opens on.
    <li className="relative rounded-xl bg-background/10 p-3 dark:bg-foreground/10">
      {/* Each side's name over their puzzles won, so neither name is cut short. */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-x-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5">
            <Avatar player={champion} />
            <span className="truncate text-sm font-medium">{champion.name}</span>
          </p>
          <p className="font-heading text-2xl font-bold tabular-nums">{match.lost}</p>
        </div>
        <span className="pb-1.5 text-xs opacity-70">vs</span>
        <div className="flex min-w-0 flex-col items-end">
          <p className="flex items-center gap-1.5">
            <span className="truncate text-sm font-medium">{challenger?.name ?? "Unknown"}</span>
            {challenger && <Avatar player={challenger} />}
          </p>
          <p className="font-heading text-2xl font-bold tabular-nums">{match.won}</p>
        </div>
      </div>
      <p className="mt-1 grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 text-xs">
        <span />
        <span className="opacity-70">{`puzzles won of ${match.shared} shared · ${state}`}</span>
        <span className="text-right">
          {challenger && <FeudLink one={champion} other={challenger} period="day" />}
        </span>
      </p>
    </li>
  );
}
