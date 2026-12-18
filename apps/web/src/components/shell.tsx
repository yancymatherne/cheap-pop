import { cn } from "cn";
import Link from "next/link";

/**
 * A screen's main column: one width for reading, `wide` for Home's leaderboard. `back` links
 * to the screen above it, for a visitor who arrived from a shared link.
 */
export function Shell({
  wide = false,
  back,
  children,
}: {
  wide?: boolean;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-1 flex-col gap-6 p-4 sm:p-6",
        wide ? "max-w-2xl" : "max-w-xl",
      )}
    >
      {back && (
        <nav className="text-sm">
          <Link
            href={back.href}
            className="text-muted-foreground underline-offset-2 hover:underline"
          >
            ← {back.label}
          </Link>
        </nav>
      )}
      {children}
    </main>
  );
}
