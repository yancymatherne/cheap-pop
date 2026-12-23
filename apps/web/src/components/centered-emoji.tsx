"use client";

/** How finely an emoji is drawn to find its drawing: four canvas pixels to each CSS pixel. */
const SCALE = 4;

/** Where each emoji's drawing is centred, by emoji and font: the same emoji is measured once. */
const drawings = new Map<string, Drawing>();

/** The middle of an emoji's drawing, in CSS pixels right of its advance's middle and below its baseline. */
interface Drawing {
  right: number;
  below: number;
}

/**
 * Where an emoji's drawing is centred. Emoji fonts draw glyphs off the centre of their own box,
 * each by its own amount, and do not report it (Apple's sits about 1.5 px left at this size,
 * which `measureText` calls centred), so the emoji is drawn on a canvas and its pixels found.
 */
function drawing(emoji: string, font: string): Drawing | undefined {
  const key = `${font} ${emoji}`;
  const known = drawings.get(key);
  if (known) return known;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return undefined;
  context.font = font;
  const {
    width,
    fontBoundingBoxAscent: ascent,
    fontBoundingBoxDescent: descent,
  } = context.measureText(emoji);
  // Room around the box, for a drawing that spills past it.
  const pad = Math.ceil(ascent + descent);
  canvas.width = Math.ceil((width + 2 * pad) * SCALE);
  canvas.height = Math.ceil((ascent + descent + 2 * pad) * SCALE);
  context.scale(SCALE, SCALE);
  context.font = font;
  context.fillText(emoji, pad, pad + ascent);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  let [left, top, right, bottom] = [canvas.width, canvas.height, -1, -1];
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if ((data[(y * canvas.width + x) * 4 + 3] ?? 0) < 16) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y + 1);
    }
  }
  if (right < 0) return undefined;
  const found = {
    right: (left + right) / 2 / SCALE - pad - width / 2,
    below: (top + bottom) / 2 / SCALE - pad - ascent,
  };
  drawings.set(key, found);
  return found;
}

/** Moves an emoji so its drawing, not its text box, sits on the middle of its own box. */
function centre(element: HTMLElement) {
  const style = getComputedStyle(element);
  const found = drawing(
    element.textContent,
    `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
  );
  if (!found) return;
  // Where the browser put the baseline: the top of an empty box sitting on it.
  const marker = document.createElement("span");
  marker.style.cssText = "display:inline-block;width:0;height:0";
  element.append(marker);
  const box = element.getBoundingClientRect();
  const baseline = marker.getBoundingClientRect().top - box.top;
  marker.remove();
  const across = -found.right;
  const down = box.height / 2 - baseline - found.below;
  element.style.translate = `${across.toFixed(2)}px ${down.toFixed(2)}px`;
}

/**
 * An emoji centred by its drawing in a box that centres its children (flex or grid), so it
 * looks centred whichever emoji font the device has. Measured once fonts have loaded.
 */
export function CenteredEmoji({ emoji }: { emoji: string }) {
  return (
    <span
      ref={(element) => {
        if (element) void document.fonts.ready.then(() => centre(element));
      }}
    >
      {emoji}
    </span>
  );
}
