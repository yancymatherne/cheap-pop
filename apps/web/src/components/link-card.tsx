import Link from "next/link";

/** A card that opens another page: its name, then what is there, with an arrow. */
export function LinkCard({ href, title, detail }: { href: string; title: string; detail: string }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-3 text-sm font-medium hover:bg-muted/50"
    >
      {title}
      <span className="text-right text-muted-foreground">{detail} →</span>
    </Link>
  );
}
