import { cn } from "cn";
import { ExternalLink } from "lucide-react";
import type { Manifest } from "@cheap-pop/schema";
import { buttonVariants } from "./ui/button";

/** A button to play the game on its own site, in a new tab. */
export function PlayLink({
  game,
  className,
}: {
  game: Manifest["games"][number];
  className?: string;
}) {
  return (
    <a
      href={game.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(buttonVariants(), "shrink-0 rounded-full", className)}
    >
      Play
      <ExternalLink aria-hidden="true" />
      <span className="sr-only"> {game.name} (opens in a new tab)</span>
    </a>
  );
}
