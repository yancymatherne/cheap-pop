import { ChevronRight } from "lucide-react";
import { cn } from "cn";
import { count, formatDay, type Result } from "@cheap-pop/core";
import { groupDays, type GroupDay } from "@/lib/game-stats";
import { puzzleNumber, puzzleResults } from "@/lib/games";
import { formatAverage, type Scale } from "@/lib/leaderboard";
import { PuzzleRows, postedLine, puzzleName } from "./puzzle-results";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { StatTile, StatTileText, statTile } from "../stat-tile";
import { percent } from "@/lib/format";
import { useReadySiteData } from "@/lib/data/site-data";

/**
 * The puzzles the group found hardest and easiest, each opening that puzzle's results, then
 * how often the group solves the game, for a game that can be failed: for one that can't,
 * a solve rate is always 100%.
 */
export function GameStats({
  results,
  scale,
  cannotFail,
}: {
  results: readonly Result[];
  scale: Scale;
  cannotFail: boolean;
}) {
  const days = groupDays(results, scale);
  const failed = results.filter((result) => !result.solved).length;
  const rate = (results.length - failed) / results.length;
  return (
    <section
      aria-label="Game stats"
      className={cn("grid grid-cols-2 gap-3", !cannotFail && days?.easiest && "sm:grid-cols-3")}
    >
      {days && <DayTile label="Hardest day" day={days.hardest} results={results} />}
      {days?.easiest && <DayTile label="Easiest day" day={days.easiest} results={results} />}
      {/* Under the two days on a phone; beside them where there is room, or beside a lone hardest day. */}
      {!cannotFail && (
        <div className={cn("grid", days?.easiest ? "col-span-2 sm:col-span-1" : "col-span-1")}>
          <StatTile
            label="Group solve rate"
            value={percent(rate)}
            detail={`${count(failed, "fail")} all time`}
          />
        </div>
      )}
    </section>
  );
}

/** A tile for one puzzle and the group's average on it, which opens that puzzle's results. */
function DayTile({
  label,
  day,
  results,
}: {
  label: string;
  day: GroupDay;
  results: readonly Result[];
}) {
  const { latest } = useReadySiteData();
  const puzzle = puzzleResults(results, day.puzzle);
  if (!puzzle) return null;
  return (
    <Dialog>
      <DialogTrigger className={statTile(false, "relative hover:bg-muted/50")}>
        <ChevronRight
          aria-hidden="true"
          className="absolute top-3 right-2 size-4 text-muted-foreground"
        />
        <StatTileText
          label={label}
          value={puzzleNumber(day.puzzle) ?? formatDay(day.date, latest)}
          detail={
            `group avg ${formatAverage(day.average)}` +
            (day.fails > 0 ? ` · ${count(day.fails, "fail")}` : "")
          }
        />
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold">
            {puzzleName(puzzle, `${formatDay(puzzle.date, latest)} puzzle`)}
          </DialogTitle>
          <DialogDescription>
            {label} · {postedLine(puzzle, latest)}
          </DialogDescription>
        </DialogHeader>
        <PuzzleRows puzzle={puzzle} />
      </DialogContent>
    </Dialog>
  );
}
