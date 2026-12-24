"use client";

import type { Player } from "@cheap-pop/core";
import type { ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { playerStyle } from "@/lib/player-color";
import { useLoadedSiteData } from "@/lib/data/site-data";

/**
 * A player's initials on their color, for beside their name (research/05). The initials are
 * hidden from screen readers, since the name is right there; the champion's belt and the
 * number one contender's mark are not, so "current champion" or "number one contender" is
 * read out, and named in a tooltip on hover. Both come from the site data, so they show
 * wherever the player does; the belt page's champion card labels both.
 */
export function Avatar({
  player,
  size = 20,
}: {
  player: Player;
  /** Width and height in pixels, 20 to 64. */
  size?: number;
}) {
  const site = useLoadedSiteData();
  const champion = site?.champion === player.id;
  const contender = site?.contender === player.id;
  const avatar = (
    <span
      className="player relative inline-flex shrink-0 items-center justify-center rounded-full bg-(--player) font-semibold text-(--player-ink)"
      style={{ ...playerStyle(player.color), width: size, height: size, fontSize: size * 0.42 }}
    >
      <span aria-hidden="true">{player.initials}</span>
      {champion && <Belt />}
      {contender && <ContenderMark size={size} />}
    </span>
  );
  if (champion) return <MarkTooltip about="Current champion">{avatar}</MarkTooltip>;
  if (contender) return <MarkTooltip about="Number one contender">{avatar}</MarkTooltip>;
  return avatar;
}

/**
 * The charts' tooltip on a marked avatar, on hover only. The avatar is not a button: it sits
 * inside its player's link, and the link's name already reads the mark out.
 */
function MarkTooltip({ about, children }: { about: string; children: ReactElement }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={children} />
        <TooltipContent>
          <div style={TOOLTIP_STYLE} className="border px-3 py-2 shadow-sm">
            {about}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

/** A gold strap wrapped around the lower part of the circle, with a starred center plate. */
function Belt() {
  return (
    <>
      <svg viewBox="0 0 40 40" aria-hidden="true" className="absolute inset-0 size-full">
        {/* A band around the lower half: its ends follow the circle, its edges curve with it. */}
        <path
          d="M1.27,27 Q20,31 38.73,27 A20,20 0 0,1 34.28,34 Q20,38 5.72,34 A20,20 0 0,1 1.27,27z"
          fill="#C9A227"
          stroke="#6B5208"
          strokeWidth="0.8"
        />
        <rect
          x="14.5"
          y="28"
          width="11"
          height="10"
          rx="3.5"
          fill="#E9C54A"
          stroke="#6B5208"
          strokeWidth="1"
        />
        <path
          d="M20,31.2 l1.3,2.5 2.8,.4 -2,1.9 .5,2.7 -2.6,-1.4 -2.6,1.4 .5,-2.7 -2,-1.9 2.8,-.4z"
          transform="translate(0,-2)"
          fill="#6B5208"
        />
      </svg>
      <span className="sr-only">current champion</span>
    </>
  );
}

/**
 * "#1" in a dark pill at the top right, ringed in the page color so it stands off the
 * avatar: text, not a color, so it reads in any theme and without color vision.
 */
function ContenderMark({ size }: { size: number }) {
  const mark = Math.max(11, Math.round(size * 0.42));
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute flex items-center justify-center rounded-full bg-foreground font-bold leading-none text-background ring-2 ring-background"
        style={{
          height: mark,
          paddingInline: mark * 0.18,
          fontSize: mark * 0.64,
          top: -mark * 0.25,
          right: -mark * 0.45,
        }}
      >
        #1
      </span>
      <span className="sr-only">number one contender</span>
    </>
  );
}
