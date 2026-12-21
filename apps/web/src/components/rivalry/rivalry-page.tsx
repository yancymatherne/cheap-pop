"use client";

import { cn } from "cn";
import {
  formatDay,
  Temporal,
  type IsoDate,
  type Player,
  type PlayerId,
  type Result,
} from "@cheap-pop/core";
import {
  headToHead,
  inPeriod,
  nextPeriod,
  periodKey,
  periodLabel,
  previousPeriod,
  type Matchup,
  type Period,
  WEEKDAYS,
} from "@cheap-pop/stats";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { puzzleNumber } from "@/lib/games";
import { atMostOneDecimal, oneDecimal } from "@/lib/format";
import { playerStyle } from "@/lib/player-color";
import { findPlayer, playerHref, rivalryHref } from "@/lib/players";
import {
  periodDays,
  rivalry,
  rivalryPuzzles,
  RECENT_DAYS,
  type Race,
  type RivalryDay,
  type RivalryGame,
  type RivalryPuzzle,
  type Run,
  type Tally,
} from "@/lib/rivalry";
import { useSiteData } from "@/lib/site-data";
import { usePageTitle } from "@/lib/use-page-title";
import { Notice, pendingView } from "../data-view";
import { HeadToHeadBar } from "../head-to-head-bar";
import { PageHeader } from "../page-header";
import { PeriodPicker, PeriodStepper } from "../period-picker";
import { Section } from "../section";
import { Shell } from "../shell";
import { StatTile, statTile } from "../stat-tile";

const TO_PLAYERS = { href: "/players", label: "Players" };

/** The periods the address can name; with none, the page shows all time. */
const STEPPED: readonly Period[] = ["day", "week", "month"];

/** How a tally reads aloud: "98 won, 112 lost, 41 tied". */
const said = ({ won, lost, tied }: Tally) => `${won} won, ${lost} lost, ${tied} tied`;

/** A run's days: "Jun 3 – 11", or one day. */
const span = (run: Run, latest: IsoDate) =>
  run.from === run.to
    ? formatDay(run.from, latest)
    : `${formatDay(run.from, latest)} – ${formatDay(run.to, latest)}`;

/** Puzzles a matchup's two shared. */
const shared = (pair: Matchup) => pair.wins + pair.losses + pair.ties;

/**
 * The pair to show: the two in the address, or for any missing, the opponent with the most
 * puzzles shared with the other (or, with neither, the pair with the most).
 */
function pick(
  players: readonly Player[],
  results: readonly Result[],
  a: string,
  b: string,
): [Player, Player] | undefined {
  const one = findPlayer(players, a);
  const other = findPlayer(players, b);
  if (one && other && one.id !== other.id) return [one, other];
  const pairs = headToHead(results).toSorted((x, y) => shared(y) - shared(x));
  const known = one ?? other;
  const pair = known ? pairs.find((matchup) => matchup.player === known.id) : pairs[0];
  const first = known ?? players.find((player) => player.id === pair?.player);
  const second = players.find((player) => player.id === pair?.opponent);
  return first && second ? [first, second] : undefined;
}

/**
 * The period key the address's `at` names, or the latest period's when it names none, an
 * invalid date or one past the data.
 */
function periodAt(period: Period, at: string | null, latest: IsoDate): string {
  if (at && /^\d{4}-\d{2}-\d{2}$/.test(at) && at <= latest) {
    try {
      return periodKey(period, Temporal.PlainDate.from(at, { overflow: "reject" }).toString());
    } catch {
      // Not a real date, such as Feb 31: the latest period instead.
    }
  }
  return periodKey(period, latest);
}

/**
 * Two players' rivalry (research/05, the Rivalry mockup): their head-to-head over a period, its
 * days one by one, who owns which game and how often each played it, each one's best run and
 * their closest races; a single day shows each game's own scores instead. `?a=` and `?b=` choose
 * the two, a missing or unknown one filled with the likeliest rival; `?period=` and `?at=` the
 * period, all time without them. Every choice is kept in the address, so a view can be shared.
 */
export function RivalryPage() {
  const params = useSearchParams();
  const router = useRouter();
  const state = useSiteData();
  const pair =
    state.status === "ready"
      ? pick(
          state.data.manifest.players,
          state.data.results,
          params.get("a") ?? "",
          params.get("b") ?? "",
        )
      : undefined;
  usePageTitle(pair && `${pair[0].name} vs ${pair[1].name}`);

  const pending = pendingView(state);
  if (pending || state.status !== "ready") return <Shell back={TO_PLAYERS}>{pending}</Shell>;
  if (!pair) {
    return (
      <Shell back={TO_PLAYERS}>
        <PageHeader title="Rivalry" />
        <Notice title="No rivalries yet">No two players have done the same puzzle.</Notice>
      </Shell>
    );
  }

  const { results, latest, games, manifest } = state.data;
  const { players } = manifest;
  const [one, other] = pair;
  const period = STEPPED.find((option) => option === params.get("period")) ?? "all";
  const key = periodAt(period, params.get("at"), latest);
  const latestKey = periodKey(period, latest);
  // The pair's first result, where stepping back ends.
  let first = latest;
  for (const result of results) {
    if ((result.player === one.id || result.player === other.id) && result.date < first) {
      first = result.date;
    }
  }

  const show = (shown: [Player, Player], chosen: Period, at = key) => {
    // The latest period goes without `at`, so the link stays on the latest as days pass.
    const current = at === periodKey(chosen, latest);
    const href = rivalryHref(...shown, { period: chosen, at: current ? undefined : at });
    router.replace(href, { scroll: false });
  };
  const choose = (side: 0 | 1, id: PlayerId) => {
    const chosen = players.find((player) => player.id === id);
    if (!chosen) return;
    // Choosing the player on the other side swaps the two.
    const kept = pair[side === 0 ? 1 : 0];
    const partner = kept.id === chosen.id ? pair[side] : kept;
    show(side === 0 ? [chosen, partner] : [partner, chosen], period);
  };
  // A new period keeps the day on show in view: from a past week to its month, say.
  const choosePeriod = (chosen: Period) =>
    show(
      pair,
      chosen,
      chosen === "all" ? undefined : periodKey(chosen, period === "all" ? latest : key),
    );
  const before = previousPeriod(period, key);
  const after = nextPeriod(period, key);

  const inThisPeriod = period === "all" ? results : inPeriod(results, period, key);
  const view = rivalry(inThisPeriod, one.id, other.id, periodDays(period, key, latest));
  const { record, days, games: owned, runs, closest, closestWeek } = view;
  const label = periodLabel(period, key, latest);
  const name = (id: PlayerId) => (id === one.id ? one : other).name;
  const gameName = (id: string) => games.get(id)?.name ?? id;
  const met = record.won + record.lost + record.tied > 0;

  return (
    <Shell back={TO_PLAYERS}>
      <PageHeader title="Rivalry" />

      <div className="flex items-center gap-3">
        <PlayerSelect
          label="First player"
          players={players}
          chosen={one}
          onChoose={(id) => choose(0, id)}
        />
        <span className="text-sm text-muted-foreground">vs</span>
        <PlayerSelect
          label="Second player"
          players={players}
          chosen={other}
          onChoose={(id) => choose(1, id)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <PeriodPicker period={period} onChoose={choosePeriod} />
        {period === "all" ? (
          <p aria-live="polite" className="py-3 text-center text-sm font-semibold">
            {label}
          </p>
        ) : (
          <PeriodStepper
            label={label}
            onPrevious={
              before && before >= periodKey(period, first)
                ? () => show(pair, period, before)
                : undefined
            }
            onNext={after && after <= latestKey ? () => show(pair, period, after) : undefined}
          />
        )}
      </div>

      {owned.length === 0 ? (
        <Notice title="No results">
          Neither {one.name} nor {other.name} has a result{" "}
          {period === "all" ? "yet" : "in this period"}.
        </Notice>
      ) : (
        <>
          {met ? (
            <RecordCard
              record={record}
              days={period === "day" ? undefined : days}
              title={period === "all" ? "Head-to-head · all time" : `Head-to-head · ${label}`}
              daysTitle={period === "all" ? `Last ${RECENT_DAYS} days` : "Each day"}
              alignDays={period !== "all"}
              one={one}
              other={other}
              latest={latest}
            />
          ) : (
            <Notice title="No puzzles in common">
              {one.name} and {other.name} did not do the same puzzle{" "}
              {period === "all" ? "yet" : "in this period"}.
            </Notice>
          )}

          {period === "day" ? (
            <Section id="day-heading" title="The day's games">
              <ul className="divide-y rounded-2xl border bg-card">
                {rivalryPuzzles(inThisPeriod, one.id, other.id)
                  .toSorted(
                    (a, b) =>
                      Number(b.results.every(Boolean)) - Number(a.results.every(Boolean)) ||
                      gameName(a.game).localeCompare(gameName(b.game)),
                  )
                  .map((puzzle) => (
                    <PuzzleRow
                      key={`${puzzle.game}|${puzzle.puzzle}`}
                      puzzle={puzzle}
                      game={gameName(puzzle.game)}
                      pair={pair}
                    />
                  ))}
              </ul>
            </Section>
          ) : (
            <Section boxed id="games-heading" title="Who owns which game">
              <ul className="flex flex-col gap-4">
                {owned.map((game) => (
                  <GameRow key={game.game} game={game} name={gameName(game.game)} pair={pair} />
                ))}
              </ul>
            </Section>
          )}

          {period !== "day" && met && (
            <div className="grid grid-cols-2 gap-3">
              {pair.map((player, side) => {
                const run = runs[side];
                return (
                  <StatTile
                    key={player.id}
                    label={`${player.name}'s best run`}
                    value={run ? `${run.days} ${run.days === 1 ? "day" : "days"}` : "–"}
                    detail={run ? span(run, latest) : "No day won"}
                  />
                );
              })}
            </div>
          )}

          {period !== "day" && (closest.length > 0 || closestWeek) && (
            <Section id="closest-heading" title="Closest races">
              <ul className="divide-y rounded-2xl border bg-card">
                {closest.map((race) => (
                  <RaceRow
                    key={`${race.winner.game}|${race.winner.puzzle}`}
                    race={race}
                    game={gameName(race.winner.game)}
                    name={name}
                    winner={race.winner.player === one.id ? one : other}
                    latest={latest}
                  />
                ))}
                {/* A week's own ratings race only says something over more than a week. */}
                {closestWeek && period !== "week" && (
                  <Row
                    title={`Week of ${periodLabel("week", closestWeek.week, latest)}`}
                    detail={`Puzzler Rating: ${one.name} ${oneDecimal(closestWeek.ratings[0])} vs ${other.name} ${oneDecimal(closestWeek.ratings[1])}`}
                    winner={closestWeek.ratings[0] > closestWeek.ratings[1] ? one : other}
                    by={`${oneDecimal(Math.abs(closestWeek.ratings[0] - closestWeek.ratings[1]))} rating`}
                  />
                )}
              </ul>
            </Section>
          )}
        </>
      )}
    </Shell>
  );
}

/** The record over the period, big, with its days one by one under it. */
function RecordCard({
  record,
  days,
  title,
  daysTitle,
  alignDays,
  one,
  other,
  latest,
}: {
  record: Tally;
  /** None for a single day. */
  days: RivalryDay[] | undefined;
  title: string;
  daysTitle: string;
  /** Start the first day under its weekday, as a calendar does, for a week or month. */
  alignDays: boolean;
  one: Player;
  other: Player;
  latest: IsoDate;
}) {
  // The first day's weekday, 1 for Monday, as its grid column.
  const firstColumn = days?.[0] && Temporal.PlainDate.from(days[0].date).dayOfWeek;
  return (
    <section aria-labelledby="record-heading" className={statTile(true, "gap-3")}>
      <h2 id="record-heading" className="text-xs">
        {title}
      </h2>
      <p className="sr-only">
        {one.name}: {said(record)}
      </p>
      {/* The numbers are said above; the names stay, as links to each player's page. */}
      <div className="flex items-end justify-between gap-3">
        <Side player={one} wins={record.won} />
        <span aria-hidden="true" className="pb-6 text-sm opacity-80">
          {record.tied} {record.tied === 1 ? "tie" : "ties"}
        </span>
        <Side player={other} wins={record.lost} end />
      </div>
      <HeadToHeadBar
        won={record.won}
        lost={record.lost}
        tied={record.tied}
        colors={[one.color, other.color]}
        className="h-2"
      />
      {days && (
        <>
          <h3 className="mt-1 text-xs">{daysTitle}</h3>
          {alignDays && (
            <p
              aria-hidden="true"
              className="-mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10px] opacity-70"
            >
              {WEEKDAYS.map((weekday) => (
                <span key={weekday.name}>{weekday.letter}</span>
              ))}
            </p>
          )}
          <ol className={cn("grid grid-cols-7 gap-1.5", !alignDays && "sm:grid-cols-14")}>
            {days.map((day, index) => (
              <RecentDay
                key={day.date}
                day={day}
                one={one}
                other={other}
                latest={latest}
                column={alignDays && index === 0 ? firstColumn : undefined}
              />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}

/** A game's head-to-head, and how many times each played it in the period. */
function GameRow({
  game,
  name,
  pair: [one, other],
}: {
  game: RivalryGame;
  name: string;
  pair: [Player, Player];
}) {
  const met = game.won + game.lost + game.tied > 0;
  return (
    <li className="text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground tabular-nums">
          {met ? (
            <>
              <span aria-hidden="true">
                {one.name} {game.won} – {game.lost} {other.name}
              </span>
              <span className="sr-only">
                {one.name}: {said(game)}
              </span>
            </>
          ) : (
            "No puzzles in common"
          )}
        </span>
      </div>
      {met && (
        <HeadToHeadBar
          won={game.won}
          lost={game.lost}
          tied={game.tied}
          colors={[one.color, other.color]}
          className="mt-1.5"
        />
      )}
      <p className="mt-1 flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          <span className="sr-only">{one.name}: </span>
          {game.played[0]} played
        </span>
        <span>
          <span className="sr-only">{other.name}: </span>
          {game.played[1]} played
        </span>
      </p>
    </li>
  );
}

/** One puzzle of a single day: each player's own score in the game's terms, the winner's bold. */
function PuzzleRow({
  puzzle,
  game,
  pair,
}: {
  puzzle: RivalryPuzzle;
  game: string;
  pair: [Player, Player];
}) {
  const [mine, theirs] = puzzle.results;
  const number = puzzleNumber(puzzle.puzzle);
  const winner =
    mine && theirs && mine.points !== theirs.points
      ? pair[mine.points > theirs.points ? 0 : 1]
      : undefined;
  const outcome = !mine || !theirs ? "Only one played" : winner ? `${winner.name} wins` : "Tie";
  return (
    <li className="px-4 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <span className="truncate text-sm font-semibold">
          {game}
          {number && ` ${number}`}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground">{outcome}</span>
      </div>
      <div className="mt-1.5 grid grid-cols-2 gap-3 text-sm">
        {pair.map((player, side) => {
          const result = puzzle.results[side];
          return (
            <span
              key={player.id}
              className={cn(
                "player flex min-w-0 items-center gap-1.5",
                side === 1 && "flex-row-reverse text-right",
                winner && winner !== player && "text-muted-foreground",
                winner === player && "font-semibold",
              )}
              style={playerStyle(player.color)}
            >
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-(--player)" />
              <span className="sr-only">{player.name}: </span>
              <span className="truncate">{result?.raw ?? "–"}</span>
              {!result && <span className="sr-only">did not play</span>}
            </span>
          );
        })}
      </div>
    </li>
  );
}

/** A choice of player, with a dot in the chosen one's color. */
function PlayerSelect({
  label,
  players,
  chosen,
  onChoose,
}: {
  label: string;
  players: readonly Player[];
  chosen: Player;
  onChoose: (id: PlayerId) => void;
}) {
  return (
    <label
      className="player relative flex min-w-0 flex-1 items-center gap-2 rounded-xl border bg-card px-3 py-2.5 focus-within:outline-2 focus-within:outline-ring"
      style={playerStyle(chosen.color)}
    >
      <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-(--player)" />
      <span className="sr-only">{label}</span>
      <select
        value={chosen.id}
        onChange={(event) => onChoose(event.target.value)}
        className="min-w-0 flex-1 appearance-none truncate bg-transparent font-semibold outline-none"
      >
        {players.map((player) => (
          <option key={player.id} value={player.id}>
            {player.name}
          </option>
        ))}
      </select>
      <span aria-hidden="true" className="text-muted-foreground">
        ▾
      </span>
    </label>
  );
}

/** One side of the record: wins, big, over the name, which opens the player's page. */
function Side({ player, wins, end = false }: { player: Player; wins: number; end?: boolean }) {
  return (
    <div className={cn("min-w-0", end && "text-right")}>
      <p aria-hidden="true" className="font-heading text-5xl font-bold tabular-nums">
        {wins}
      </p>
      <Link
        href={playerHref(player)}
        className={cn(
          "flex items-center gap-1.5 text-sm font-semibold underline-offset-2 hover:underline",
          end && "flex-row-reverse",
        )}
        style={playerStyle(player.color)}
      >
        <span aria-hidden="true" className="player size-2.5 shrink-0 rounded-full bg-(--player)" />
        <span className="truncate">{player.name}</span>
      </Link>
    </div>
  );
}

/** One of the days shown: who won it, in their color and initials, or even, or no meeting. */
function RecentDay({
  day,
  one,
  other,
  latest,
  column,
}: {
  day: RivalryDay;
  one: Player;
  other: Player;
  latest: IsoDate;
  /** The grid column to start in, 1 to 7: the first day's weekday. */
  column?: number;
}) {
  const met = day.won !== undefined;
  const won = day.won ?? 0;
  const lost = day.lost ?? 0;
  const winner = won > lost ? one : lost > won ? other : undefined;
  const label = !met
    ? `${formatDay(day.date, latest)}: no puzzle in common`
    : `${formatDay(day.date, latest)}: ${winner ? `${winner.name} won` : "even"}, ${won}–${lost}${day.tied ? `–${day.tied}` : ""}`;
  return (
    <li
      aria-label={label}
      title={label}
      className={cn(
        "player grid aspect-square place-items-center rounded-md text-[10px] font-semibold",
        winner
          ? "bg-(--player) text-(--player-ink)"
          : met
            ? "bg-current/25"
            : "border border-current/25",
      )}
      style={{ ...(winner && playerStyle(winner.color)), gridColumnStart: column }}
    >
      <span aria-hidden="true">{winner?.initials ?? (met ? "=" : "")}</span>
    </li>
  );
}

/** A closest race on one puzzle. */
function RaceRow({
  race,
  game,
  name,
  winner,
  latest,
}: {
  race: Race;
  game: string;
  name: (id: PlayerId) => string;
  winner: Player;
  latest: IsoDate;
}) {
  const number = puzzleNumber(race.winner.puzzle);
  return (
    <Row
      title={`${game}${number ? ` ${number}` : ""} · ${formatDay(race.winner.date, latest)}`}
      detail={`${name(race.winner.player)} ${race.winner.raw} vs ${name(race.loser.player)} ${race.loser.raw}`}
      winner={winner}
      by={`${atMostOneDecimal(race.margin)} ${race.margin === 1 ? "point" : "points"}`}
    />
  );
}

/** A row of the closest races: what, the two scores, and who won by how much. */
function Row({
  title,
  detail,
  winner,
  by,
}: {
  title: string;
  detail: string;
  winner: Player;
  by: string;
}) {
  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{title}</span>
        <span className="block text-xs text-muted-foreground">{detail}</span>
      </span>
      <span className="shrink-0 text-right">
        <span className="flex items-center justify-end gap-1.5 text-sm font-semibold">
          <span
            aria-hidden="true"
            className="player size-2.5 rounded-full bg-(--player)"
            style={playerStyle(winner.color)}
          />
          {winner.name}
        </span>
        <span className="block text-xs text-muted-foreground">by {by}</span>
      </span>
    </li>
  );
}
