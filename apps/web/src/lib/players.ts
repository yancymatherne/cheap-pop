import type { Player } from "@cheap-pop/core";

/**
 * The player a link's slug leads to, current or past, following a merge to the survivor.
 * Undefined when no player has the slug.
 */
export function findPlayer(players: readonly Player[], slug: string): Player | undefined {
  const found = players.find((player) => player.slugs.includes(slug));
  return found?.mergedInto === undefined
    ? found
    : players.find((player) => player.id === found.mergedInto);
}

/** A player's page, by their current slug. */
export const playerHref = (player: Player) => `/player?p=${player.slugs[0]}`;
