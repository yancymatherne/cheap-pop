import { count, type Player, type Result } from "@cheap-pop/core";
import { formatDay, isToday } from "@/lib/games";
import { Avatar } from "../avatar";

const average = (own: readonly Result[]) =>
  own.reduce((sum, result) => sum + result.points, 0) / own.length;

/**
 * The latest puzzle day at a glance: who leads on average points, and who has posted. Called
 * "Today" when that day is the visitor's today.
 */
export function TodayCard({
  results,
  date,
  players,
}: {
  results: readonly Result[];
  date: string;
  players: readonly Player[];
}) {
  const day = results.filter((result) => result.date === date);
  const byPlayer = Map.groupBy(day, (result) => result.player);
  const [leader] = [...byPlayer].toSorted(([, a], [, b]) => average(b) - average(a));
  const leading = leader && players.find((player) => player.id === leader[0]);
  const today = isToday(date);
  // Someone who has not posted may still post today; an earlier day is over.
  const absent = today ? "not yet" : "no results";
  // Who posted first, most games first; everyone else after, dimmed.
  const posted = players
    .filter((player) => byPlayer.has(player.id))
    .toSorted((a, b) => (byPlayer.get(b.id)?.length ?? 0) - (byPlayer.get(a.id)?.length ?? 0));
  const waiting = players.filter((player) => !byPlayer.has(player.id));

  return (
    <section
      aria-labelledby="today-heading"
      className="rounded-2xl bg-foreground p-4 text-background dark:bg-secondary dark:text-foreground"
    >
      <h2 id="today-heading" className="text-xs opacity-70">
        {today ? "Today" : "Latest day"} · puzzles for {formatDay(date)}
      </h2>
      {leader && leading && (
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-heading text-2xl font-bold">{leading.name} leads</span>
          <span className="text-sm opacity-70">
            {Math.round(average(leader[1]))} pts avg · {count(leader[1].length, "game")}
          </span>
        </p>
      )}
      <h3 className="mt-4 text-xs opacity-70">Who&apos;s posted</h3>
      <ul className="mt-2 flex flex-wrap gap-2 text-xs">
        {[...posted, ...waiting].map((player) => {
          const played = byPlayer.get(player.id)?.length;
          return (
            <li
              key={player.id}
              className={`flex items-center gap-1.5 rounded-full bg-background/10 py-1 pr-2.5 pl-1 dark:bg-foreground/10 ${played ? "" : "opacity-50"}`}
            >
              <Avatar player={player} />
              {player.name} · {played ? count(played, "game") : absent}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
