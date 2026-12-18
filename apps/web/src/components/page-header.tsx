import { cn } from "cn";

/**
 * A screen's title and the line under it, the same on every screen. `avatar` goes before the
 * title, `action` after it (a game's Play), and `children` under the line (a game's chip).
 */
export function PageHeader({
  title,
  subtitle,
  avatar,
  action,
  titleClassName,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  avatar?: React.ReactNode;
  action?: React.ReactNode;
  /** Home hides its title on wide screens, where the top bar names the site. */
  titleClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="flex items-center gap-4">
      {avatar}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4">
          <h1
            className={cn("min-w-0 font-heading text-3xl font-bold tracking-tight", titleClassName)}
          >
            {title}
          </h1>
          {action}
        </div>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        {children}
      </div>
    </header>
  );
}
