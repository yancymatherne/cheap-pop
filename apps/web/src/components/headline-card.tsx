import { cn } from "cn";

/**
 * A headline card's colors: ink in the light theme, a dark grey in the dark one. Not the theme's
 * `primary`, which turns near-white in the dark theme: a bright slab that glares, and dims player
 * colors, whose dark-theme shades are made for dark backgrounds. For a box that is not a
 * `HeadlineCard`, such as a strong stat tile.
 */
export const HEADLINE_COLORS =
  "bg-primary text-primary-foreground dark:bg-secondary dark:text-secondary-foreground";

/**
 * A screen's headline: what it leads with, on a dark card under a small heading, as Home's
 * Today card and a rivalry's record. `className` lays out the content, heading included.
 */
export function HeadlineCard({
  id,
  title,
  className,
  children,
}: {
  /** The heading's id, which names the card for screen readers. */
  id: string;
  title: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("rounded-2xl p-4", HEADLINE_COLORS, className)}>
      <h2 id={id} className="text-xs opacity-70">
        {title}
      </h2>
      {children}
    </section>
  );
}
