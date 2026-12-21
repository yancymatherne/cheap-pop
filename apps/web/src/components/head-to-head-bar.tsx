import { cn } from "cn";
import { playerStyle } from "@/lib/player-color";

/**
 * A head-to-head as one bar: the first player's wins in their color from the left, the other's
 * from the right, and ties as the gap between: the text color, faint, so it shows on any card. Decoration only: the numbers say it in words.
 */
export function HeadToHeadBar({
  won,
  lost,
  tied,
  colors,
  className,
}: {
  won: number;
  lost: number;
  tied: number;
  /** The first player's color, then the other's; a missing one draws the page's grey. */
  colors: [string | undefined, string | undefined];
  className?: string;
}) {
  const played = won + lost + tied;
  if (played === 0) return null;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-1.5 justify-between overflow-hidden rounded-full bg-current/20",
        className,
      )}
    >
      <Part share={won / played} color={colors[0]} />
      <Part share={lost / played} color={colors[1]} />
    </span>
  );
}

/** One player's part of the bar. */
function Part({ share, color }: { share: number; color: string | undefined }) {
  return (
    <span
      className="player bg-(--player)"
      style={{ ...(color && playerStyle(color)), width: `${100 * share}%` }}
    />
  );
}
