import { cn } from "cn";
import { HEADLINE_COLORS } from "./headline-card";

interface StatTileProps {
  label: string;
  value: string;
  detail?: React.ReactNode;
  /** The screen's headline number, in the ink color. */
  strong?: boolean;
}

/** A stat tile's box, for a tile that is something else too, such as a button. */
export const statTile = (strong = false, className?: string) =>
  cn(
    "flex flex-col gap-1 rounded-2xl border p-4 text-left",
    strong ? HEADLINE_COLORS : "bg-card",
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
