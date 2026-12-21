import { cn } from "cn";

interface StatTileProps {
  label: string;
  value: string;
  detail?: React.ReactNode;
  /** The screen's headline number, in the ink color. */
  strong?: boolean;
}

/**
 * A screen's headline card: ink in the light theme, a dark grey in the dark one, as the Today
 * card has always been. Not the theme's `primary`, which turns near-white in the dark theme: a
 * bright slab that glares, and dims player colors, whose dark-theme shades are made for dark
 * backgrounds.
 */
export const HEADLINE_CARD =
  "bg-primary text-primary-foreground dark:bg-secondary dark:text-secondary-foreground";

/** A stat tile's box, for a tile that is something else too, such as a button. */
export const statTile = (strong = false, className?: string) =>
  cn(
    "flex flex-col gap-1 rounded-2xl border p-4 text-left",
    strong ? HEADLINE_CARD : "bg-card",
    className,
  );

/** A stat tile's label, value and detail, as spans so a tile can be a button. */
export function StatTileText({ label, value, detail, strong = false }: StatTileProps) {
  const muted = !strong && "text-muted-foreground";
  return (
    <>
      <span className={cn("text-xs", muted)}>{label}</span>
      <span className="font-heading text-2xl font-bold tabular-nums">{value}</span>
      {detail && <span className={cn("text-xs", muted)}>{detail}</span>}
    </>
  );
}

/** One number with its label and a line of detail, as on the player and game pages. */
export function StatTile(props: StatTileProps) {
  return (
    <div className={statTile(props.strong)}>
      <StatTileText {...props} />
    </div>
  );
}
