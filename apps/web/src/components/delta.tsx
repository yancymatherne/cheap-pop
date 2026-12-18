import type { Period } from "@cheap-pop/stats";
import { cn } from "cn";
import { formatDelta } from "@/lib/boards";

/** The period before each period, as a change reads out: "up 2 from last week". */
const LAST = { day: "the day before", week: "last week", month: "last month", all: "" };

/**
 * How far something moved since the period before: ▲ or ▼ and how far, read out as "up 2 from
 * last week". Nothing when there is no `delta` or it reads as none, on screen and to screen
 * readers alike. `visibleSince` shows "vs last week" beside it.
 *
 * Blue up, orange down, never red and green (ADR-001): the arrow carries the meaning.
 * `className` can take the colors over where they would not read, such as on a filled tile.
 */
export function Delta({
  delta,
  format,
  period,
  visibleSince = false,
  className,
}: {
  delta: number | undefined;
  format: (value: number) => string;
  period: Period;
  visibleSince?: boolean;
  className?: string;
}) {
  if (delta === undefined) return null;
  const change = formatDelta(delta, format);
  if (!change) return null;
  return (
    <span className={cn("text-xs", change.up ? "text-up" : "text-down", className)}>
      <span aria-hidden="true">{change.up ? "▲" : "▼"}</span>
      <span className="sr-only">{change.up ? " up " : " down "}</span>
      {change.by}
      <span className="sr-only"> from {LAST[period]}</span>
      {visibleSince && <span aria-hidden="true"> vs {LAST[period]}</span>}
    </span>
  );
}
