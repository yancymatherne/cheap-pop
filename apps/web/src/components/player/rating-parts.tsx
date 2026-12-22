import { RATING_PART_MAX, type PuzzlerRating, type RatingPart } from "@cheap-pop/stats";
import { oneDecimal, percent } from "@/lib/format";

/**
 * A Puzzler Rating's four parts (ADR-005): what each measured, and how many of the rating's
 * points it adds, as text and as a bar in the player's color. The four add up to the rating.
 */
export function RatingParts({ rating: { parts } }: { rating: PuzzlerRating }) {
  const rows: { name: string; part: RatingPart; measured: string }[] = [
    { name: "Solve %", part: parts.solve, measured: percent(parts.solve.measured) },
    {
      name: "Points per result",
      part: parts.points,
      measured: Math.round(parts.points.measured).toString(),
    },
    { name: "Perfect %", part: parts.perfect, measured: percent(parts.perfect.measured) },
    {
      name: "Botch % (lower is better)",
      part: parts.botch,
      measured: percent(parts.botch.measured),
    },
  ];
  return (
    <ul className="flex flex-col gap-3">
      {rows.map(({ name, part, measured }) => (
        <li key={name} className="text-sm">
          <div className="flex justify-between gap-3">
            <span>{name}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {measured} · adds {oneDecimal(part.adds)}
            </span>
          </div>
          <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-(--player)"
              style={{ width: `${(100 * part.adds) / RATING_PART_MAX}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
