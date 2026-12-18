import type { CSSProperties } from "react";

/** The box of every tooltip: the charts' (recharts) and the calendar's, which draws the same. */
export const TOOLTIP_STYLE: CSSProperties = {
  background: "var(--popover)",
  borderColor: "var(--border)",
  borderRadius: 8,
  fontSize: 12,
};
