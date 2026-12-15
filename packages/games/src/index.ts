// What other packages use. Game folders import what they need by relative path.
export { defineGame } from "./define";
export { geoGames } from "./_families/geogames";
export type { GameDef, Share } from "./define";
export { resolvePuzzle } from "./puzzle";
export { BOTCH_UNDER } from "./points";
export { games, getGame } from "./registry";
export { normalizeText, splitEmoji } from "./_text";
