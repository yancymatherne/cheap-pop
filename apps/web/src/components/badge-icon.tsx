import { cn } from "cn";
import { CenteredEmoji } from "./centered-emoji";

/**
 * A badge's emoji on its tile, hidden from screen readers since the badge's name is beside it.
 * `faded` for a badge nobody has earned yet.
 */
export function BadgeIcon({ icon, faded = false }: { icon: string; faded?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-10 flex-none place-items-center rounded-xl bg-muted text-xl leading-none",
        faded && "opacity-40 grayscale",
      )}
    >
      <CenteredEmoji emoji={icon} />
    </span>
  );
}
