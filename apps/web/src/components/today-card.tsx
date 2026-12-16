import { Temporal, type Player, type Result } from "@cheap-pop/core";
import { formatDay } from "@/lib/games";
import { Avatar } from "./avatar";

const average = (own: readonly Result[]) =>
  own.reduce((sum, result) => sum + result.points, 0) / own.length;
const games = (count: number) => `${count} ${count === 1 ? "game" : "games"}`;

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
  const today = Temporal.Now.plainDateISO().toString() === date;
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
            {Math.round(average(leader[1]))} pts avg · {games(leader[1].length)}
          </span>
        </p>
      )}
      <h3 className="mt-4 text-xs opacity-70">Who&apos;s posted</h3>
      <ul className="mt-2 flex flex-wrap gap-2 text-xs">
        {[...posted, ...waiting].map((player) => {
          const count = byPlayer.get(player.id)?.length;
          return (
            <li
              key={player.id}
              className={`flex items-center gap-1.5 rounded-full bg-background/10 py-1 pr-2.5 pl-1 dark:bg-foreground/10 ${count ? "" : "opacity-50"}`}
            >
              <Avatar player={player} />
              {player.name} · {count ? games(count) : today ? "not yet" : "no results"}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
