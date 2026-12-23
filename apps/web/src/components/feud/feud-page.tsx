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
  periodKey,
  periodLabel,
  type Matchup,
  type Period,
  WEEKDAYS,
} from "@cheap-pop/stats";
import { useRouter, useSearchParams } from "next/navigation";
import { puzzleNumber } from "@/lib/games";
import { atMostOneDecimal, oneDecimal } from "@/lib/format";
import { playerStyle } from "@/lib/player-color";
import { findPlayer } from "@/lib/players";
import {
  periodDays,
  feud,
  feudPuzzles,
  RECENT_DAYS,
  type Race,
  type FeudDay,
  type FeudGame,
  type FeudPuzzle,
  type Run,
  type Tally,
} from "@/lib/feud";
import { useReadySiteData } from "@/lib/site-data";
import { usePageTitle } from "@/lib/use-page-title";
import { Notice, WhenReady } from "../data-view";
import { HeadToHeadBar } from "../head-to-head-bar";
import { HeadlineCard } from "../headline-card";
import { PlayerName } from "../player-name";
import { PageHeader } from "../page-header";
import { PeriodChooser } from "../period-picker";
import { periodFromAddress } from "@/lib/period-address";
import { RosterLinks } from "../roster/roster-links";
import { SelectBox } from "../select-box";
import { Section } from "../section";
import { Shell } from "../shell";
import { StatTile } from "../stat-tile";
import { PAGES, feudHref } from "@/lib/pages";

/** The periods the address can name; with none, the page shows all time. */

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
 * Two players' feud (research/05, the Feud mockup): their head-to-head over a period, its
 * days one by one, who owns which game and how often each played it, each one's best run and
 * their closest races; a single day shows each game's own scores instead. `?a=` and `?b=` choose
 * the two, a missing or unknown one filled with the likeliest rival; `?period=` and `?at=` the
 * period, all time without them. Every choice is kept in the address, so a view can be shared.
 */
export function FeudPage() {
  return (
    <Shell>
      <RosterLinks />
      <WhenReady>
        <FeudContent />
      </WhenReady>
    </Shell>
  );
}

function FeudContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { results, latest, gameName, manifest } = useReadySiteData();
  const pair = pick(manifest.players, results, params.get("a") ?? "", params.get("b") ?? "");
  usePageTitle(pair && `${pair[0].name} vs ${pair[1].name}`);

  if (!pair) {
    return (
      <>
        <PageHeader title={PAGES.feud.title} />
        <Notice title="No feuds yet">No two players have done the same puzzle.</Notice>
      </>
    );
  }

  const { players } = manifest;
  const [one, other] = pair;
  const { period, key } = periodFromAddress(params, latest, "all");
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
    const href = feudHref(...shown, { period: chosen, at: current ? undefined : at });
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

  const inThisPeriod = period === "all" ? results : inPeriod(results, period, key);
  const view = feud(inThisPeriod, one.id, other.id, periodDays(period, key, latest));
  const { record, days, games: owned, runs, closest, closestWeek } = view;
  // One of the period's days, chosen on the record card to show that day's games below.
  const chosenDay =
    period === "day" ? undefined : days.find((day) => day.date === params.get("day"))?.date;
  // Choosing the chosen day again goes back to the whole period.
  const chooseDay = (date: IsoDate) => {
    const current = key === periodKey(period, latest);
    const day = date === chosenDay ? undefined : date;
    router.replace(feudHref(...pair, { period, at: current ? undefined : key, day }), {
      scroll: false,
    });
  };
  const name = (id: PlayerId) => (id === one.id ? one : other).name;
  const met = faced(record);
  // Only the games they both did a puzzle of: a game only one of them plays has no owner.
  const sharedGames = owned.filter(faced);

  return (
    <>
      <PageHeader title={PAGES.feud.title} />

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

      <PeriodChooser
        period={period}
        at={key}
        first={first}
        latest={latest}
        onShow={(chosen, at) => show(pair, chosen, at)}
      />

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
              daysTitle={period === "all" ? `Last ${RECENT_DAYS} days` : "Each day"}
              alignDays={period !== "all"}
              chosenDay={chosenDay}
              onChooseDay={chooseDay}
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

          {period === "day" || chosenDay ? (
            <DayGames
              results={chosenDay ? inThisPeriod.filter((r) => r.date === chosenDay) : inThisPeriod}
              day={chosenDay}
              pair={pair}
            />
          ) : (
            sharedGames.length > 0 && (
              <Section boxed id="games-heading" title="Who owns which game">
                <ul className="flex flex-col gap-4">
                  {sharedGames.map((game) => (
                    <GameRow key={game.game} game={game} name={gameName(game.game)} pair={pair} />
                  ))}
                </ul>
              </Section>
            )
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
    </>
  );
}

/** Whether the two did any puzzle in common: a won, lost or tied one. */
const faced = (tally: Tally) => tally.won + tally.lost + tally.tied > 0;

/**
 * The record over the period, big, with its days one by one under it. Its title leaves the
 * period out: the picker and stepper right above it say it.
 */
function RecordCard({
  record,
  days,
  daysTitle,
  alignDays,
  chosenDay,
  onChooseDay,
  one,
  other,
  latest,
}: {
  record: Tally;
  /** None for a single day. */
  days: FeudDay[] | undefined;
  daysTitle: string;
  /** Start the first day under its weekday, as a calendar does, for a week or month. */
  alignDays: boolean;
  /** The day whose games show below, if one is chosen. */
  chosenDay: IsoDate | undefined;
  onChooseDay: (date: IsoDate) => void;
  one: Player;
  other: Player;
  latest: IsoDate;
}) {
  // The first day's weekday, 1 for Monday, as its grid column.
  const firstColumn = days?.[0] && Temporal.PlainDate.from(days[0].date).dayOfWeek;
  return (
    <HeadlineCard id="record-heading" title="Head-to-head" className="flex flex-col gap-3">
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
          <h3 className="mt-1 text-xs">
            {daysTitle} <span className="opacity-70">· tap a day for its games</span>
          </h3>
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
                chosen={day.date === chosenDay}
                onChoose={() => onChooseDay(day.date)}
                column={alignDays && index === 0 ? firstColumn : undefined}
              />
            ))}
          </ol>
        </>
      )}
    </HeadlineCard>
  );
}

/**
 * A day's games, each puzzle with both players' scores: the single day's view, or a day chosen
 * on the record card, which says its date.
 */
function DayGames({
  results,
  day,
  pair,
}: {
  results: readonly Result[];
  /** The chosen day, if the view is a longer period. */
  day: IsoDate | undefined;
  pair: [Player, Player];
}) {
  const { gameName, latest } = useReadySiteData();
  const puzzles = feudPuzzles(results, pair[0].id, pair[1].id);
  return (
    <Section id="day-heading" title="The day's games" aside={day && formatDay(day, latest)}>
      {puzzles.length === 0 ? (
        <Notice title="No games">Neither played that day.</Notice>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {puzzles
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
      )}
    </Section>
  );
}

/** A game's head-to-head, and how many times each played it in the period. */
function GameRow({
  game,
  name,
  pair: [one, other],
}: {
  game: FeudGame;
  name: string;
  pair: [Player, Player];
}) {
  return (
    <li className="text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground tabular-nums">
          <span aria-hidden="true">
            {one.name} {game.won} – {game.lost} {other.name}
          </span>
          <span className="sr-only">
            {one.name}: {said(game)}
          </span>
        </span>
      </div>
      <HeadToHeadBar
        won={game.won}
        lost={game.lost}
        tied={game.tied}
        colors={[one.color, other.color]}
        className="mt-1.5"
      />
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
  puzzle: FeudPuzzle;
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
    <SelectBox
      label={label}
      value={chosen.id}
      options={players.map((player) => ({ value: player.id, label: player.name }))}
      onChoose={onChoose}
      lead={<span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-(--player)" />}
      className="player flex-1"
      style={playerStyle(chosen.color)}
    />
  );
}

/** One side of the record: wins, big, over the name, which opens the player's page. */
function Side({ player, wins, end = false }: { player: Player; wins: number; end?: boolean }) {
  return (
    <div className={cn("min-w-0 text-sm font-semibold", end && "text-right")}>
      <p aria-hidden="true" className="font-heading text-5xl font-bold tabular-nums">
        {wins}
      </p>
      <PlayerName player={player} end={end} />
    </div>
  );
}

/** One of the days shown: who won it, in their color and initials, or even, or no meeting. */
function RecentDay({
  day,
  one,
  other,
  latest,
  chosen,
  onChoose,
  column,
}: {
  day: FeudDay;
  one: Player;
  other: Player;
  latest: IsoDate;
  /** Whether its games show below; choosing it again shows the whole period. */
  chosen: boolean;
  onChoose: () => void;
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
      // The chosen day ringed in the card's own text color: the day's ink can be as dark as the card.
      className={cn("player rounded-md", chosen && "outline-2 outline-offset-2 outline-current")}
      style={{ ...(winner && playerStyle(winner.color)), gridColumnStart: column }}
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={chosen}
        title={label}
        onClick={onChoose}
        className={cn(
          "grid aspect-square w-full place-items-center rounded-md text-[10px] font-semibold",
          winner
            ? "bg-(--player) text-(--player-ink)"
            : met
              ? "bg-current/25"
              : "border border-current/25",
        )}
      >
        <span aria-hidden="true">{winner?.initials ?? (met ? "=" : "")}</span>
      </button>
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
      <span className="shrink-0 text-sm font-semibold">
        <PlayerName player={winner} end />
        <span className="block text-right text-xs font-normal text-muted-foreground">by {by}</span>
      </span>
    </li>
  );
}
