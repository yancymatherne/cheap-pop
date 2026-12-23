"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Page } from "@/lib/pages";
import { buttonVariants } from "./ui/button";

/**
 * The links between the pages of one nav tab, at the top of each, the current one filled: the
 * honors under the Title, or The Card and Rise and fall. On a phone the row scrolls sideways if
 * it must, and starts scrolled so the current one shows in full.
 */
export function PageLinks({ label, pages }: { label: string; pages: readonly Page[] }) {
  const pathname = usePathname();
  const currentLink = useRef<HTMLAnchorElement>(null);
  // Each page has its own row, so once, when it opens.
  useEffect(() => {
    currentLink.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);
  return (
    <nav aria-label={label}>
      <ul
        className={cn(
          "-ml-4 flex gap-2 overflow-x-auto pl-4 [scrollbar-width:none]",
          // Short of the theme switch, which sits top right on phones; it moves to the bar on wider screens.
          "mr-12 md:mx-0 md:mr-0 md:pl-0",
          // Room for the links' taller tap areas, which the scrolling row would clip.
          "-my-2.5 py-2.5",
        )}
      >
        {pages.map(({ href, title }) => {
          const current = pathname === href;
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                ref={current ? currentLink : undefined}
                aria-current={current ? "page" : undefined}
                // Looks 28 px tall; taps land in 44.
                className={cn(
                  buttonVariants({ size: "sm", variant: current ? "default" : "outline" }),
                  "relative rounded-full after:absolute after:inset-x-0 after:-inset-y-2.5",
                )}
              >
                {title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
