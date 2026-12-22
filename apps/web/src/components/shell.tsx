import { cn } from "cn";
import Link from "next/link";
import type { Page } from "@/lib/pages";
import { ThemeSwitch } from "./theme-provider";

/**
 * A screen's main column, the same width as the top bar so their edges line up. `back` links
 * to the screen above it, for a visitor who arrived from a shared link.
 */
export function Shell({ back, children }: { back?: Page; children: React.ReactNode }) {
  return (
    <main
      id="content"
      className="relative mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4 sm:p-6"
    >
      {/* On phones, where the nav is at the bottom, the theme sits at the column's top right. */}
      <ThemeSwitch className="absolute top-4 right-4 sm:top-6 sm:right-6 md:hidden" />
      {back && (
        <nav className="text-sm">
          <Link
            href={back.href}
            // A tap area 44 px tall around the small text.
            className={cn(
              "relative text-muted-foreground underline-offset-2 hover:underline",
              "after:absolute after:-inset-x-2 after:-inset-y-3.5",
            )}
          >
            ← {back.title}
          </Link>
        </nav>
      )}
      {children}
    </main>
  );
}
