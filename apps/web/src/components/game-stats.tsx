import type { Result } from "@cheap-pop/core";
import { hardestDay } from "@/lib/game-stats";
import { formatDay, puzzleNumber } from "@/lib/games";
import { formatAverage, type Scale } from "@/lib/leaderboard";

const fails = (count: number) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "fail" : "fails"}`;

/** Two tiles: the puzzle the group found hardest, and how often the group solves the game. */
export function GameStats({ results, scale }: { results: readonly Result[]; scale: Scale }) {
  const hardest = hardestDay(results, scale);
  const failed = results.filter((result) => !result.solved).length;
  const rate = (results.length - failed) / results.length;
  return (
    <section aria-label="Game stats" className="grid grid-cols-2 gap-3">
      {hardest && (
        <Tile
          name="Hardest day"
          value={puzzleNumber(hardest.puzzle) ?? formatDay(hardest.date)}
          detail={
            `group avg ${formatAverage(hardest.average)}` +
            (hardest.fails > 0 ? ` · ${fails(hardest.fails)}` : "")
          }
        />
      )}
      <Tile
        name="Group solve rate"
        value={rate.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 1 })}
        detail={`${fails(failed)} all time`}
      />
    </section>
  );
}

function Tile({ name, value, detail }: { name: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <p className="text-xs text-muted-foreground">{name}</p>
      <p className="font-heading text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}
