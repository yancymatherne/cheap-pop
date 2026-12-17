import type { Round } from "@cheap-pop/core";
import { splitEmoji } from "@cheap-pop/games";

/**
 * A result's rounds, left to right. A round with a score shows the score, its emoji on
 * hover, unless `tiles` asks for the emoji. A round shared as a row of squares, as in
 * Connections, shows its one colour, or a muted ✕ when the row is mixed: a mistake.
 * Otherwise each round is its emoji.
 */
export function RoundDetail({
  rounds,
  tiles = false,
}: {
  rounds: readonly Round[] | undefined;
  /** Shows each round's emoji even when it has a score, as the game's own tiles. */
  tiles?: boolean;
}) {
  if (!rounds?.length) return null;
  // A round is its position: the list is fixed and never reordered, hence index keys.
  const emoji = tiles && rounds.every((round) => round.tier !== undefined);
  if (!emoji && rounds.some((round) => round.value !== undefined)) {
    return (
      <span className="flex gap-1 text-muted-foreground tabular-nums">
        {rounds.map((round, i) => (
          // oxlint-disable-next-line react/no-array-index-key
          <span key={i} title={round.tier} className="w-7 text-right">
            {round.value ?? round.tier}
          </span>
        ))}
      </span>
    );
  }
  const rows = rounds.map((round) => splitEmoji(round.tier ?? ""));
  if (rows.some((row) => row.length > 1)) {
    return (
      <span className="flex items-center gap-0.5">
        {rows.map((row, i) =>
          row.every((cell) => cell === row[0]) ? (
            // oxlint-disable-next-line react/no-array-index-key
            <span key={i}>{row[0]}</span>
          ) : (
            // oxlint-disable-next-line react/no-array-index-key
            <span key={i} className="w-[1.25em] text-center text-muted-foreground">
              ✕
            </span>
          ),
        )}
      </span>
    );
  }
  return <span className="tracking-tight">{rounds.map((round) => round.tier).join("")}</span>;
}
