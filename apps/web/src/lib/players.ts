import type { Player } from "@cheap-pop/core";

/**
 * The player a link's slug leads to, current or past. A merged player's slugs move to the
 * survivor, so their old links lead there too. Undefined when no player has the slug.
 */
export const findPlayer = (players: readonly Player[], slug: string): Player | undefined =>
  players.find((player) => player.slugs.includes(slug));

/** A player's page, by their current slug. */
export const playerHref = (player: Player) => `/player?p=${player.slugs[0]}`;
