"use client";

import { useState } from "react";

/**
 * What was saved under `key` for this visit (the tab's session), over `initial`: a field
 * the saved value lacks keeps its default, and anything unreadable gives `initial`.
 *
 * @param valid - Whether a saved value still makes sense, such as a column an older build
 *   had: one that doesn't gives `initial`.
 */
export function savedState<T extends object>(
  key: string,
  initial: T,
  valid: (saved: T) => boolean = () => true,
): T {
  if (typeof sessionStorage === "undefined") return initial;
  try {
    const saved: T = { ...initial, ...JSON.parse(sessionStorage.getItem(key) ?? "{}") };
    return valid(saved) ? saved : initial;
  } catch {
    return initial;
  }
}

/** `useState` kept for the visit under `key`, so a choice survives a reload. */
export function useSessionState<T extends object>(
  key: string,
  initial: T,
  valid?: (saved: T) => boolean,
) {
  const [state, setState] = useState(() => savedState(key, initial, valid));
  const save = (next: T) => {
    sessionStorage.setItem(key, JSON.stringify(next));
    setState(next);
  };
  return [state, save] as const;
}
