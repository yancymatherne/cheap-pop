import type { Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";
import Link from "next/link";
import { rivalryHref } from "@/lib/players";

/**
 * A chevron to two players' rivalry that stretches over the nearest positioned ancestor, so the
 * whole row it sits in opens it. Put other links in the row above it (`relative z-10`).
 */
export function RivalryLink({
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
      href={rivalryHref(one, other, period && { period })}
      className="stretched text-muted-foreground after:absolute after:inset-0 after:content-['']"
    >
      <span aria-hidden="true">›</span>
      <span className="sr-only">
        Rivalry: {one.name} vs {other.name}
      </span>
    </Link>
  );
}
