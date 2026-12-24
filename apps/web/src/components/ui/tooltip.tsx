"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { useState, type PointerEvent } from "react";

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

function Tooltip<Payload>({ ...props }: TooltipPrimitive.Root.Props<Payload>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger<Payload>({ ...props }: TooltipPrimitive.Trigger.Props<Payload>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

/**
 * Where a tooltip shows, above its trigger and kept on screen. It draws nothing itself: the
 * children are the box, such as recharts' `DefaultTooltipContent`, so it matches the charts.
 */
function TooltipContent({
  side = "top",
  sideOffset = 6,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & Pick<TooltipPrimitive.Positioner.Props, "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side={side} sideOffset={sideOffset} className="isolate z-50">
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className="origin-(--transform-origin) data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0"
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

/**
 * One tooltip shared by many triggers, so a tap on another moves it there. Pass `handle` to
 * the `Tooltip`, and spread `trigger` on each `TooltipTrigger` with its own `id` and `payload`.
 *
 * Base UI's tooltip ignores touch, so the trigger opens it on a tap. A drag that scrolls
 * ends in pointercancel, not pointerup, so it opens nothing; and the tap's own click must
 * not close what the tap opened.
 */
function useSharedTooltip<Payload>() {
  const [handle] = useState(() => TooltipPrimitive.createHandle<Payload>());
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") handle.open(event.currentTarget.id);
  };
  return { handle, trigger: { handle, onPointerUp, closeOnClick: false } };
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, useSharedTooltip };
