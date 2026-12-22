import { BEST_RATING, MOST_PER_PART, type PuzzlerRating } from "@cheap-pop/stats";
import { oneDecimal, percent } from "@/lib/format";

/** The most one part adds to the rating: a quarter of the best rating, 39.6. */
export const RATING_PART_MAX = BEST_RATING / 4;

/**
 * A Puzzler Rating's four parts (ADR-005): what each measured, and how many of the rating's
 * points it adds, as text and as a bar in the player's color. The four add up to the rating.
 */
export function RatingParts({ rating }: { rating: PuzzlerRating }) {
  const { components, inputs } = rating;
  const parts = [
    { name: "Solve %", value: percent(inputs.solveRate), score: components.solve },
    {
      name: "Points per result",
      value: Math.round(inputs.pointsPerResult).toString(),
      score: components.points,
    },
    { name: "Perfect %", value: percent(inputs.perfectRate), score: components.perfect },
    {
      name: "Botch % (lower is better)",
      value: percent(inputs.botchRate),
      score: components.botch,
    },
  ];
  return (
    <ul className="flex flex-col gap-3">
      {parts.map((part) => (
        <li key={part.name} className="text-sm">
          <div className="flex justify-between gap-3">
            <span>{part.name}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {part.value} · adds {oneDecimal((part.score / MOST_PER_PART) * RATING_PART_MAX)}
            </span>
          </div>
          <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-(--player)"
              style={{ width: `${(100 * part.score) / MOST_PER_PART}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
