import Link from "next/link";
import type { Page } from "@/lib/pages";

/** A card that opens another page: its name, then what is there, with an arrow. */
export function LinkCard({ page, detail }: { page: Page; detail: string }) {
  return (
    <Link
      href={page.href}
      className="flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-sm font-medium hover:bg-muted/50"
    >
      {page.title}
      <span className="text-right text-muted-foreground">{detail} →</span>
    </Link>
  );
}
