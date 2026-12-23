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
  roster: { href: "/roster", title: "Roster" },
  belt: { href: "/belt", title: "Title belt" },
  hallOfFame: { href: "/hall-of-fame", title: "Hall of fame" },
  badges: { href: "/badges", title: "Badges" },
  botchamania: { href: "/botchamania", title: "Botchamania" },
  game: { href: "/game", title: "Game" },
  player: { href: "/player", title: "Player" },
  feud: { href: "/feud", title: "Feud" },
  riseAndFall: { href: "/rise-and-fall", title: "Rise and fall" },
} as const satisfies Record<string, Page>;

/** A game's page. */
export const gameHref = (game: GameId) => `${PAGES.game.href}?id=${encodeURIComponent(game)}`;

/** A player's page, by their current slug. */
/** A badge on the badges page: its row, by the badge's ID. */
export const badgeHref = (badge: string) => `${PAGES.badges.href}#${badge}`;

export const playerHref = (player: Player) => `${PAGES.player.href}?p=${player.slugs[0]}`;

/**
 * Two players' feud page, by their current slugs: all time, or a period, the latest unless
 * `at` (the period's key) says otherwise; `day`, one of its days chosen to show that day's games.
 */
export function feudHref(
  one: Player,
  other: Player,
  view?: { period: Period; at?: string | undefined; day?: string | undefined },
) {
  const pair = `${PAGES.feud.href}?a=${one.slugs[0]}&b=${other.slugs[0]}`;
  if (!view) return pair;
  const period = view.period === "all" ? "" : `&period=${view.period}`;
  const at = view.period !== "all" && view.at ? `&at=${view.at}` : "";
  const day = view.day ? `&day=${view.day}` : "";
  return `${pair}${period}${at}${day}`;
}
