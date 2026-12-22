import type { GameId, Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";

/** A page of the site: where it lives and its one name. */
export interface Page {
  href: string;
  title: string;
}

/**
 * Every page, with the one name that its tab, header, nav tab, back links and link cards all
 * use. A page about one game, player or pair names the tab after them once it knows; its title
 * here only says what kind of page it is. Home's header names the site; its title names it
 * among the pages.
 */
export const PAGES = {
  boards: { href: "/", title: "Boards" },
  card: { href: "/card", title: "The Card" },
  players: { href: "/players", title: "Players" },
  belt: { href: "/belt", title: "Title belt" },
  hallOfFame: { href: "/hall-of-fame", title: "Hall of fame" },
  badges: { href: "/badges", title: "Badges" },
  fails: { href: "/fails", title: "Group fails" },
  game: { href: "/game", title: "Game" },
  player: { href: "/player", title: "Player" },
  rivalry: { href: "/rivalry", title: "Rivalry" },
} as const satisfies Record<string, Page>;

/** A game's page. */
export const gameHref = (game: GameId) => `${PAGES.game.href}?id=${encodeURIComponent(game)}`;

/** A player's page, by their current slug. */
/** A badge on the badges page: its row, by the badge's ID. */
export const badgeHref = (badge: string) => `${PAGES.badges.href}#${badge}`;

export const playerHref = (player: Player) => `${PAGES.player.href}?p=${player.slugs[0]}`;

/**
 * Two players' rivalry page, by their current slugs: all time, or a period, the latest unless
 * `at` (the period's key) says otherwise.
 */
export function rivalryHref(one: Player, other: Player, view?: { period: Period; at?: string }) {
  const pair = `${PAGES.rivalry.href}?a=${one.slugs[0]}&b=${other.slugs[0]}`;
  if (!view || view.period === "all") return pair;
  return `${pair}&period=${view.period}${view.at ? `&at=${view.at}` : ""}`;
}
