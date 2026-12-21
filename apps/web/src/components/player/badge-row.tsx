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

/** What an icon's tooltip says: the trigger's `payload`, handed back to the tooltip. */
interface TooltipPayload {
  title: string;
  detail?: string;
  day: string;
}

/** An award as a sentence, for screen readers: "Main Eventer II, 5 reigns, earned Dec 4". */
const said = ({ title, detail, day }: TooltipPayload) =>
  [title, detail, `earned ${day}`].filter(Boolean).join(", ");

/**
 * A player's badges as a row of icons under their name: one icon per award, a tiered badge's
 * icons together. Each icon names its award in a tooltip on hover, focus or a tap, and to
 * screen readers, so the emoji is never the only label.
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
      <ul aria-label="Badges" className="-mt-3 flex flex-wrap gap-x-2 gap-y-1">
        {badgeGroups(awards).map(({ definition, awards: tiers }) => (
          <li key={definition.id} className="flex">
            {tiers.map((award) => {
              const payload: TooltipPayload = {
                title: award.title,
                ...(award.detail && { detail: award.detail }),
                day: formatDay(award.earnedOn, latest),
              };
              const id = `badge-${award.badge}-${award.tier ?? 0}`;
              return (
                <TooltipTrigger
                  key={id}
                  id={id}
                  handle={tooltip}
                  payload={payload}
                  aria-label={said(payload)}
                  onPointerUp={tap}
                  // Or the tap's own click would close what the tap opened.
                  closeOnClick={false}
                  className="grid size-7 place-items-center rounded-md text-lg leading-none outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span aria-hidden="true">{definition.icon}</span>
                </TooltipTrigger>
              );
            })}
          </li>
        ))}
      </ul>
      <Tooltip handle={tooltip}>
        {({ payload }) => (
          <TooltipContent>
            <div style={TOOLTIP_STYLE} className="max-w-64 border px-3 py-2 shadow-sm">
              <p className="font-medium">{payload?.title}</p>
              {payload?.detail && <p className="text-muted-foreground">{payload.detail}</p>}
              <p className="text-muted-foreground">Earned {payload?.day}</p>
            </div>
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}
