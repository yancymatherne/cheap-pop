import { cn } from "cn";

/**
 * A part of a screen under its own heading: the title, an optional note beside it (`aside`)
 * and a line about it under it (`about`), then its content, spaced evenly. `boxed` draws it as
 * a card.
 */
export function Section({
  id,
  title,
  aside,
  about,
  boxed = false,
  children,
}: {
  /** The heading's id, which names the section for screen readers. */
  id: string;
  title: React.ReactNode;
  aside?: React.ReactNode;
  about?: React.ReactNode;
  boxed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn(boxed && "rounded-2xl border bg-card p-4")}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={id} className="font-heading text-lg font-bold">
          {title}
        </h2>
        {aside && <p className="text-sm text-muted-foreground">{aside}</p>}
      </div>
      {about && <p className="text-sm text-muted-foreground">{about}</p>}
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  );
}
