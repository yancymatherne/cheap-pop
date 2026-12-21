import { playerShades } from "@cheap-pop/core";
import { useTheme } from "next-themes";
import { useCallback } from "react";

/**
 * A player color's shade for the theme on show, from the theme provider, for what has to name a
 * color outright: Recharts draws with SVG attributes, so a chart cannot follow the theme through
 * CSS the way `playerStyle` and the `player` utility do.
 */
export function usePlayerShade(): (color: string) => string {
  const dark = useTheme().resolvedTheme === "dark";
  return useCallback((color) => playerShades(color)[dark ? "dark" : "light"], [dark]);
}
