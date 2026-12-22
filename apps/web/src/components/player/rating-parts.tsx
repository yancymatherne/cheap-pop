import { RATING_PART_MAX, type PuzzlerRating } from "@cheap-pop/stats";
import { oneDecimal, percent } from "@/lib/format";

/**
 * A Puzzler Rating's four parts (ADR-005): what each measured, and how many of the rating's
 * points it adds, as text and as a bar in the player's color. The four add up to the rating.
 */
export function RatingParts({ rating }: { rating: PuzzlerRating }) {
  const { parts: added, inputs } = rating;
  const parts = [
    { name: "Solve %", value: percent(inputs.solveRate), adds: added.solve },
    {
      name: "Points per result",
      value: Math.round(inputs.pointsPerResult).toString(),
      adds: added.points,
    },
    { name: "Perfect %", value: percent(inputs.perfectRate), adds: added.perfect },
    {
      name: "Botch % (lower is better)",
      value: percent(inputs.botchRate),
      adds: added.botch,
    },
  ];
  return (
    <ul className="flex flex-col gap-3">
      {parts.map((part) => (
        <li key={part.name} className="text-sm">
          <div className="flex justify-between gap-3">
            <span>{part.name}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {part.value} · adds {oneDecimal(part.adds)}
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
