/**
 * Player colors (docs/design/README, research/05). Ingest gives each player one of these in
 * order and publishes its light color; the site looks that color up here for the player's
 * brighter dark-mode shade and the avatar text that reads on each. A color that is not in
 * the palette is used as is in both themes.
 *
 * Based on the colorblind-safe Okabe–Ito set; the colors also differ in lightness, so a
 * name or initials always comes with them (color is never the only signal).
 */

export interface PlayerShades {
  /** The published color, for light mode. */
  light: string;
  dark: string;
  /** Avatar text on `light`. */
  inkLight: string;
  /** Avatar text on `dark`. */
  inkDark: string;
}

const INK = "#16181D";
const INK_ON_DARK = "#0F1115";

export const PLAYER_PALETTE: readonly PlayerShades[] = [
  { light: "#0072B2", dark: "#3D9BE0", inkLight: "#FFFFFF", inkDark: INK_ON_DARK },
  { light: "#E69F00", dark: "#F0B23A", inkLight: INK, inkDark: INK_ON_DARK },
  { light: "#CC79A7", dark: "#E39AC4", inkLight: INK, inkDark: INK_ON_DARK },
  { light: "#009E73", dark: "#2DBE95", inkLight: INK, inkDark: INK_ON_DARK },
  { light: "#56B4E9", dark: "#9AD3F5", inkLight: INK, inkDark: INK_ON_DARK },
  { light: "#D55E00", dark: "#F2803A", inkLight: INK, inkDark: INK_ON_DARK },
];

/** A published player color's shades in both themes. */
export function playerShades(color: string): PlayerShades {
  const known = PLAYER_PALETTE.find((shades) => shades.light.toLowerCase() === color.toLowerCase());
  return known ?? { light: color, dark: color, inkLight: INK, inkDark: INK_ON_DARK };
}
