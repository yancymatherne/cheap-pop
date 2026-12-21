import type { Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";

/**
 * The player a link's slug leads to, current or past. A merged player's slugs move to the
 * survivor, so their old links lead there too. Undefined when no player has the slug.
 */
export const findPlayer = (players: readonly Player[], slug: string): Player | undefined =>
  players.find((player) => player.slugs.includes(slug));

/** A player's page, by their current slug. */
export const playerHref = (player: Player) => `/player?p=${player.slugs[0]}`;

/**
 * Two players' rivalry page, by their current slugs: all time, or a period, the latest unless
 * `at` (the period's key) says otherwise.
 */
export function rivalryHref(one: Player, other: Player, view?: { period: Period; at?: string }) {
  const pair = `/rivalry?a=${one.slugs[0]}&b=${other.slugs[0]}`;
  if (!view || view.period === "all") return pair;
  return `${pair}&period=${view.period}${view.at ? `&at=${view.at}` : ""}`;
}
