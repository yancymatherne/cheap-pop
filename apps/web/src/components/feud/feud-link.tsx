import type { Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";
import Link from "next/link";
import { feudHref } from "@/lib/pages";

/**
 * A link to two players' feud with nothing of its own to see: it stretches over the nearest
 * positioned ancestor, so the whole row it sits in opens it, and names the feud for screen
 * readers. The row says it can be tapped (a hover tint, `has-[a.stretched:hover]`, and its
 * section's words); a keyboard's focus rings the row, rounded as the row is when the link sits
 * directly in it. Put other links in the row above it
 * (`relative z-10`).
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
      className="stretched rounded-[inherit] outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
    >
      <span className="sr-only">
        Feud: {one.name} vs {other.name}
      </span>
    </Link>
  );
}
