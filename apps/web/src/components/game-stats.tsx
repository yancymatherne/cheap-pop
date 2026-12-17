import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import type { IsoDate, Player, Result } from "@cheap-pop/core";
import { hardestDay } from "@/lib/game-stats";
import { formatDay, puzzleNumber, puzzleResults } from "@/lib/games";
import { formatAverage, type Scale } from "@/lib/leaderboard";
import { PuzzleRows, postedLine, puzzleName } from "./puzzle-results";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";

const fails = (count: number) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "fail" : "fails"}`;

/**
 * Two tiles: the puzzle the group found hardest, which opens that puzzle's results, and how
 * often the group solves the game.
 */
export function GameStats({
  results,
  scale,
  players,
  dataEnds,
}: {
  results: readonly Result[];
  scale: Scale;
  players: ReadonlyMap<string, Player>;
  dataEnds: IsoDate;
}) {
  const hardest = hardestDay(results, scale);
  const puzzle = hardest && puzzleResults(results, hardest.puzzle);
  const failed = results.filter((result) => !result.solved).length;
  const rate = (results.length - failed) / results.length;
  return (
    <section aria-label="Game stats" className="grid grid-cols-2 gap-3">
      {hardest && puzzle && (
        <Dialog>
          <DialogTrigger
            className={cn("relative rounded-xl border bg-card p-3 text-left", "hover:bg-muted/50")}
          >
            <ChevronRight
              aria-hidden="true"
              className="absolute top-3 right-2 size-4 text-muted-foreground"
            />
            <TileText
              name="Hardest day"
              value={puzzleNumber(hardest.puzzle) ?? formatDay(hardest.date)}
              detail={
                `group avg ${formatAverage(hardest.average)}` +
                (hardest.fails > 0 ? ` · ${fails(hardest.fails)}` : "")
              }
            />
          </DialogTrigger>
          <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-heading text-lg font-bold">
                {puzzleName(puzzle, `${formatDay(puzzle.date)} puzzle`)}
              </DialogTitle>
              <DialogDescription>Hardest day · {postedLine(puzzle)}</DialogDescription>
            </DialogHeader>
            <PuzzleRows puzzle={puzzle} players={players} dataEnds={dataEnds} />
          </DialogContent>
        </Dialog>
      )}
      <div className="rounded-xl border bg-card p-3">
        <TileText
          name="Group solve rate"
          value={rate.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 1 })}
          detail={`${fails(failed)} all time`}
        />
      </div>
    </section>
  );
}

/** A tile's name, value and detail, as spans so a tile can be a button. */
function TileText({ name, value, detail }: { name: string; value: string; detail: string }) {
  return (
    <>
      <span className="block text-xs text-muted-foreground">{name}</span>
      <span className="block font-heading text-2xl font-bold tabular-nums">{value}</span>
      <span className="block text-xs text-muted-foreground">{detail}</span>
    </>
  );
}
