import type { CSSProperties } from "react";
import { playerShades } from "@cheap-pop/core";

/**
 * The CSS variables that let an element with the `player` class draw in a player's color:
 * `bg-(--player)`, `text-(--player-ink)` and so on follow the theme with no script, so there is
 * no flash of the wrong shade on load.
 */
interface PlayerStyle extends CSSProperties {
  "--player-light": string;
  "--player-dark": string;
  "--player-ink-light": string;
  "--player-ink-dark": string;
}

export function playerStyle(color: string): PlayerStyle {
  const shades = playerShades(color);
  return {
    "--player-light": shades.light,
    "--player-dark": shades.dark,
    "--player-ink-light": shades.inkLight,
    "--player-ink-dark": shades.inkDark,
  };
}

/** The group's color, which is no player's: the page's grey, for the same `player` utilities. */
export const GROUP_STYLE: CSSProperties & Record<`--${string}`, string> = {
  "--player-light": "var(--muted-foreground)",
  "--player-dark": "var(--muted-foreground)",
};
