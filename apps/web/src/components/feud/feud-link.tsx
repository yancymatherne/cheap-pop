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
  at,
}: {
  one: Player;
  other: Player;
  /** The period to open on: all time by default. */
  period?: Period;
  /** Which day, week or month, by its key: the latest by default. */
  at?: string | undefined;
}) {
  return (
    <Link
      href={feudHref(one, other, period && { period, ...(at !== undefined && { at }) })}
      // Its surroundings' color, quieter, so it shows on the dark headline card as on a page.
      className="stretched opacity-70 after:absolute after:inset-0 after:content-['']"
    >
      <span aria-hidden="true">›</span>
      <span className="sr-only">
        Feud: {one.name} vs {other.name}
      </span>
    </Link>
  );
}
