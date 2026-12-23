"use client";

import { Crown, ListChecks, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitch } from "./theme-provider";
import { CARD_PAGES } from "./card/card-links";
import { HONOR_PAGES } from "./honor-links";
import { ROSTER_PAGES } from "./roster/roster-links";
import { PAGES } from "@/lib/pages";

// The Map joins with the map itself (M8). A game page and Rise and fall belong to the Card; a player's page and
// a feud to the Roster; the Hall of fame, Badges and Botchamania to the Title, with the belt.
const TABS = [
  { page: PAGES.boards, label: PAGES.boards.title, Icon: Trophy, also: [] },
  {
    page: PAGES.card,
    label: PAGES.card.title,
    Icon: ListChecks,
    also: [PAGES.game, ...CARD_PAGES],
  },
  { page: PAGES.belt, label: "Title", Icon: Crown, also: HONOR_PAGES },
  {
    page: PAGES.roster,
    label: PAGES.roster.title,
    Icon: Users,
    also: [PAGES.player, ...ROSTER_PAGES],
  },
];

/**
 * The main navigation: a bar along the bottom on phones, within thumb reach, and along the
 * top on wider screens.
 */
export function AppNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t bg-card pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b"
    >
      <div className="mx-auto flex max-w-2xl items-center md:gap-6 md:px-6">
        <Link href={PAGES.boards.href} className="hidden font-heading text-lg font-bold md:block">
          Cheap Pop
        </Link>
        <ul className="grid flex-1 grid-cols-4 md:flex md:flex-none md:gap-1">
          {TABS.map(({ page: { href }, label, Icon, also }) => {
            const current = pathname === href || also.some((other) => other.href === pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`flex h-14 flex-col items-center justify-center gap-0.5 text-xs md:h-12 md:flex-row md:gap-2 md:px-3 md:text-sm ${current ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Icon aria-hidden="true" className="size-5 md:size-4" strokeWidth={1.8} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <ThemeSwitch className="ml-auto hidden md:inline-flex" />
      </div>
    </nav>
  );
}
