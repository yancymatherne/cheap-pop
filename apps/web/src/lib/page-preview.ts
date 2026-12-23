import { PLAYER_PALETTE } from "@cheap-pop/core";
import type { Metadata } from "next";
// Lucide's shapes as data: lucide-react's components run only in the browser, and these are
// drawn at build time. The same release as lucide-react, so the icons match the site's.
import { Bomb, Crown, Landmark, ListChecks, Medal, TrendingUp, Users, type IconNode } from "lucide";
import { PAGES } from "./pages";

/**
 * The link previews of the main pages: each its own picture, drawn at build time from what is
 * here and nothing from the data, by app/preview. The home page, and the game, player and feud pages, which are
 * one page each with the subject in the address, keep the site's picture (app/opengraph-image.png).
 */
export const PREVIEWS = {
  card: { line: "Today's games, and who has played each.", Icon: ListChecks },
  belt: { line: "The championship, won and defended head to head.", Icon: Crown },
  hallOfFame: { line: "The records, and who holds them.", Icon: Landmark },
  badges: { line: "Every badge, and who has earned it.", Icon: Medal },
  botchamania: { line: "Puzzles that beat everyone who played them.", Icon: Bomb },
  roster: { line: "Everyone in the group, and how they're doing.", Icon: Users },
  riseAndFall: { line: "How much each game is played, and for how long.", Icon: TrendingUp },
} satisfies Partial<Record<keyof typeof PAGES, { line: string; Icon: IconNode }>>;

/** The pages with a preview of their own. */
export type PreviewPage = keyof typeof PREVIEWS;

/** A preview's file under preview/, named after its page's address: `hall-of-fame.png`. */
export const previewFile = (page: PreviewPage) => `${PAGES[page].href.slice(1)}.png`;

/** The pages with a preview of their own, in order. */
export const PREVIEW_PAGES = Object.keys(PREVIEWS).filter((page): page is PreviewPage =>
  Object.hasOwn(PREVIEWS, page),
);

/** A preview's size, the one chat apps show largest. */
export const PREVIEW_SIZE = { width: 1200, height: 630 };

/** A preview's alt text: the page and its line. */
export const previewAlt = (page: PreviewPage) =>
  `${PAGES[page].title} on Cheap Pop: ${PREVIEWS[page].line}`;

/** The preview's color: one from the players' palette, a different one for each page in order. */
export function previewColor(page: PreviewPage): string {
  const order = PREVIEW_PAGES.indexOf(page);
  return PLAYER_PALETTE[order % PLAYER_PALETTE.length]?.light ?? "#16181d";
}

/** What every page tells a chat app, beside its title and picture. */
export const SITE_OPEN_GRAPH = { siteName: "Cheap Pop", type: "website" } as const;

/**
 * A main page's metadata: its title, and its own preview in place of the site's. A page's Open
 * Graph replaces the layout's whole, so it carries the site's part too.
 */
export function previewMetadata(page: PreviewPage): Metadata {
  const images = [
    {
      url: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/preview/${previewFile(page)}`,
      ...PREVIEW_SIZE,
      alt: previewAlt(page),
      type: "image/png",
    },
  ];
  return {
    title: PAGES[page].title,
    openGraph: { ...SITE_OPEN_GRAPH, images },
    twitter: { card: "summary_large_image", images },
  };
}
