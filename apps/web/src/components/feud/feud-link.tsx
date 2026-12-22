import type { Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";
import Link from "next/link";
import { feudHref } from "@/lib/pages";

/**
 * A chevron to two players' feud that stretches over the nearest positioned ancestor, so the
 * whole row it sits in opens it. Put other links in the row above it (`relative z-10`).
 */
export function FeudLink({
  one,
  other,
  period,
}: {
  one: Player;
  other: Player;
  /** The period to open on: all time by default. */
  period?: Period;
}) {
  return (
    <Link
      href={feudHref(one, other, period && { period })}
      className="stretched text-muted-foreground after:absolute after:inset-0 after:content-['']"
    >
      <span aria-hidden="true">›</span>
      <span className="sr-only">
        Feud: {one.name} vs {other.name}
      </span>
    </Link>
  );
}
