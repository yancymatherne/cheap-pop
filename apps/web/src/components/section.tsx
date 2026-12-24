import { cn } from "cn";

/** The section's own address on the page: its heading's id without `-heading`. */
export const sectionAnchor = (headingId: string) => headingId.replace(/-heading$/, "");

/**
 * A part of a screen under its own heading: the title, an optional note beside it (`aside`)
 * and a line about it under it (`about`), then its content, spaced evenly. `boxed` draws it as
 * a card. The heading links to the section, `#leaderboard`, so a link can open the page there;
 * a `#` shows beside it on hover.
 */
export function Section({
  id,
  title,
  aside,
  about,
  boxed = false,
  children,
}: {
  /** The heading's id, ending `-heading`, which names the section for screen readers. */
  id: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  about?: React.ReactNode;
  boxed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={sectionAnchor(id)}
      aria-labelledby={id}
      // Clear of the bar pinned at the top on a wide screen when a link scrolls here.
      className={cn("scroll-mt-4 md:scroll-mt-16", boxed && "rounded-2xl border bg-card p-4")}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="font-heading text-lg font-bold">
          <a href={`#${sectionAnchor(id)}`} className="group/anchor rounded-sm">
            {title}
            <span
              aria-hidden="true"
              className="ml-1.5 font-normal text-muted-foreground opacity-0 group-hover/anchor:opacity-100 group-focus-visible/anchor:opacity-100"
            >
              #
            </span>
          </a>
        </h2>
        {aside && <p className="text-sm text-muted-foreground">{aside}</p>}
      </div>
      {about && <p className="text-sm text-muted-foreground">{about}</p>}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}
