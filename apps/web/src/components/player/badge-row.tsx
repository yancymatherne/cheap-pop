"use client";

import { formatDay, type IsoDate } from "@cheap-pop/core";
import { useState, type PointerEvent } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  createTooltipHandle,
} from "@/components/ui/tooltip";
import { badgeGroups, type ShownAward } from "@/lib/awards";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { roman } from "@/lib/format";

/** What an icon's tooltip says: the trigger's `payload`, handed back to the tooltip. */
interface TooltipPayload {
  title: string;
  detail?: string;
  /** "Earned Dec 4", or "Earned 3 times, last Dec 4" for a badge earned again. */
  earned: string;
}

/** An award as a sentence, for screen readers: "Main Eventer II, 5 reigns, earned Dec 4". */
const said = ({ title, detail, earned }: TooltipPayload) =>
  [title, detail, earned.toLowerCase()].filter(Boolean).join(", ");

/**
 * A player's badges as a row of chips under their name: one per badge, its icon beside its
 * highest tier past the first, or how many times it was earned if more than once, the chip's
 * border keeping the mark with its icon. Each icon names its award in a
 * tooltip on hover, focus or a tap, and to screen readers, so the emoji is never the only label.
 */
export function BadgeRow({ awards, latest }: { awards: readonly ShownAward[]; latest: IsoDate }) {
  // One tooltip for the row, so a tap on another icon moves it there.
  const [tooltip] = useState(() => createTooltipHandle<TooltipPayload>());
  if (awards.length === 0) return null;

  // Base UI's tooltip ignores touch, so a tap opens it.
  const tap = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") tooltip.open(event.currentTarget.id);
  };

  return (
    <TooltipProvider>
      {/* Closer to the name than the page's usual gap, so it reads as part of the header. */}
      <ul aria-label="Badges" className="-mt-3 flex flex-wrap gap-1.5">
        {badgeGroups(awards).map(({ definition, awards: earned }) => {
          // A group runs oldest first, so its last award is the highest tier or the newest.
          const top = earned.at(-1);
          if (!top) return null;
          const day = formatDay(top.earnedOn, latest);
          const payload: TooltipPayload = {
            title: top.title,
            ...(top.detail && { detail: top.detail }),
            earned:
              definition.kind !== "tiered" && earned.length > 1
                ? `Earned ${earned.length} times, last ${day}`
                : `Earned ${day}`,
          };
          // A first tier goes unmarked, as a badge earned once does.
          const mark =
            definition.kind === "tiered"
              ? top.tier !== undefined && top.tier > 1 && roman(top.tier)
              : earned.length > 1 && `×${earned.length}`;
          const id = `badge-${definition.id}`;
          return (
            <li key={definition.id}>
              <TooltipTrigger
                id={id}
                handle={tooltip}
                payload={payload}
                aria-label={said(payload)}
                onPointerUp={tap}
                // Or the tap's own click would close what the tap opened.
                closeOnClick={false}
                className="flex h-8 min-w-8 items-center justify-center gap-1 rounded-full border bg-card px-[5px] outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {/* A square box, and a nudge: Apple's emoji font draws each glyph about 1.5 px left
                    of and 1 px above the centre of its own box, measured from the rendered chips. */}
                <span
                  aria-hidden="true"
                  className="flex size-5 translate-x-[1.5px] translate-y-px items-center justify-center text-lg leading-none"
                >
                  {definition.icon}
                </span>
                {mark && (
                  <span aria-hidden="true" className="text-xs font-medium text-muted-foreground">
                    {mark}
                  </span>
                )}
              </TooltipTrigger>
            </li>
          );
        })}
      </ul>
      <Tooltip handle={tooltip}>
        {({ payload }) => (
          <TooltipContent>
            <div style={TOOLTIP_STYLE} className="max-w-64 border px-3 py-2 shadow-sm">
              <p className="font-medium">{payload?.title}</p>
              {payload?.detail && <p className="text-muted-foreground">{payload.detail}</p>}
              <p className="text-muted-foreground">{payload?.earned}</p>
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}
