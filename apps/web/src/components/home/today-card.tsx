import { cn } from "cn";
import { count, formatDay, type Result } from "@cheap-pop/core";
import { isToday } from "@/lib/games";
import { Avatar } from "../avatar";
import { averagePoints } from "@cheap-pop/stats";
import { useReadySiteData } from "@/lib/site-data";

/**
 * The latest puzzle day at a glance: who leads on average points, and who has posted. Called
 * "Today" when that day is the visitor's today.
 */
export function TodayCard({ results, date }: { results: readonly Result[]; date: string }) {
  const players = useReadySiteData().manifest.players;
  const day = results.filter((result) => result.date === date);
  const byPlayer = Map.groupBy(day, (result) => result.player);
  const [leader] = [...byPlayer].toSorted(([, a], [, b]) => averagePoints(b) - averagePoints(a));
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
        {today ? "Today" : "Latest day"} · puzzles for {formatDay(date, date)}
      </h2>
      {leader && leading && (
        <p className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-heading text-2xl font-bold">{leading.name} leads</span>
          <span className="text-sm opacity-70">
            avg {Math.round(averagePoints(leader[1]))} points · {count(leader[1].length, "result")}
          </span>
        </p>
      )}
      <h3 className="mt-4 text-xs opacity-70">Who&apos;s posted</h3>
      <ul className="mt-2 flex flex-wrap gap-2 text-xs">
        {[...posted, ...waiting].map((player) => {
          const played = byPlayer.get(player.id)?.length;
          return (
            // Who has not posted is outlined and quieter, not faded: fading took the text and
            // initials under 4.5:1.
            <li
              key={player.id}
              className={cn(
                "flex items-center gap-1.5 rounded-full border py-1 pr-2.5 pl-1",
                played
                  ? "border-transparent bg-background/10 dark:bg-foreground/10"
                  : "border-background/25 dark:border-foreground/20",
              )}
            >
              <Avatar player={player} />
              <span className={cn(!played && "opacity-75")}>
                {player.name} · {played ? count(played, "result") : absent}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
