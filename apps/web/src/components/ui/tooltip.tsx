"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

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

/** One tooltip shared by many triggers, and opened from code. */
const createTooltipHandle = TooltipPrimitive.createHandle;

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, createTooltipHandle };
