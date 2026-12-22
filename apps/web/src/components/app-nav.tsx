"use client";

import { ListChecks, Trophy, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitch } from "./theme-provider";

// The Map joins with the map itself (M7). A game page belongs to the Card; a player's page and
// a rivalry to Players.
const TABS = [
  { href: "/", name: "Boards", Icon: Trophy, also: ["/hall-of-fame", "/fails"] },
  { href: "/card", name: "Card", Icon: ListChecks, also: ["/game"] },
  { href: "/players", name: "Players", Icon: Users, also: ["/player", "/rivalry"] },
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
        <Link href="/" className="hidden font-heading text-lg font-bold md:block">
          Cheap Pop
        </Link>
        <ul className="grid flex-1 grid-cols-3 md:flex md:flex-none md:gap-1">
          {TABS.map(({ href, name, Icon, also }) => {
            const current = pathname === href || also.includes(pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className={`flex h-14 flex-col items-center justify-center gap-0.5 text-xs md:h-12 md:flex-row md:gap-2 md:px-3 md:text-sm ${current ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Icon aria-hidden="true" className="size-5 md:size-4" strokeWidth={1.8} />
                  {name}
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
