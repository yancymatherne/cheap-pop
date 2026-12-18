import { MOST_PER_PART, type PuzzlerRating } from "@cheap-pop/stats";

const percent = (share: number) => `${Math.round(share * 100)}%`;

/**
 * A Puzzler Rating's four parts (ADR-005), each from 0 to 2.375: what it measured and what it
 * scored, as text and as a bar in the player's color.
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
            <span className="text-muted-foreground tabular-nums">
              {part.value} · {part.score.toFixed(2)}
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
