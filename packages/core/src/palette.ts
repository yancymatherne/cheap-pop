/**
 * Player colors (docs/design/README, research/05): six of the eight colors in Okabe and Ito's
 * colorblind-safe "Color Universal Design" palette, by their published names. Black is the ink
 * and yellow is too faint on the light background. The dark-mode shades and avatar text are
 * ours. Ingest gives each player a name in this order and publishes it; the site looks the
 * name up here for the shade that fits the theme.
 *
 * The colors also differ in lightness, and a name or initials always comes with them: color
 * is never the only signal.
 */

/** A palette color, as published in the manifest. */
export type PlayerColor =
  "blue" | "orange" | "reddish-purple" | "bluish-green" | "sky-blue" | "vermillion";

export interface PlayerShades {
  light: string;
  dark: string;
  /** Avatar text on `light`. */
  inkLight: string;
  /** Avatar text on `dark`. */
  inkDark: string;
}

const INK = "#16181D";
const INK_ON_DARK = "#0F1115";

/** In the order ingest hands them out. */
export const PLAYER_PALETTE: ReadonlyMap<PlayerColor, PlayerShades> = new Map([
  ["blue", { light: "#0072B2", dark: "#3D9BE0", inkLight: "#FFFFFF", inkDark: INK_ON_DARK }],
  ["orange", { light: "#E69F00", dark: "#F0B23A", inkLight: INK, inkDark: INK_ON_DARK }],
  ["reddish-purple", { light: "#CC79A7", dark: "#E39AC4", inkLight: INK, inkDark: INK_ON_DARK }],
  ["bluish-green", { light: "#009E73", dark: "#2DBE95", inkLight: INK, inkDark: INK_ON_DARK }],
  ["sky-blue", { light: "#56B4E9", dark: "#9AD3F5", inkLight: INK, inkDark: INK_ON_DARK }],
  ["vermillion", { light: "#D55E00", dark: "#F2803A", inkLight: INK, inkDark: INK_ON_DARK }],
]);

export const PLAYER_COLORS: readonly PlayerColor[] = [...PLAYER_PALETTE.keys()];

export const isPlayerColor = (value: string): value is PlayerColor =>
  PLAYER_COLORS.some((color) => color === value);

/**
 * A published player color's shades in both themes.
 *
 * Until the next ingest (#141), the live manifest still has hex colors: a hex is matched to its
 * palette entry by its light shade, and one that is not in the palette is used as is.
 */
export function playerShades(color: string): PlayerShades {
  if (isPlayerColor(color)) return PLAYER_PALETTE.get(color) ?? fallback(color);
  const known = [...PLAYER_PALETTE.values()].find(
    (shades) => shades.light.toLowerCase() === color.toLowerCase(),
  );
  return known ?? fallback(color);
}

const fallback = (color: string): PlayerShades => ({
  light: color,
  dark: color,
  inkLight: INK,
  inkDark: INK_ON_DARK,
});
