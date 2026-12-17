"use client";

import { useState } from "react";

/**
 * What was saved under `key` for this visit (the tab's session), over `initial`: a field
 * the saved value lacks keeps its default, and anything unreadable gives `initial`.
 */
export function savedState<T extends object>(key: string, initial: T): T {
  if (typeof sessionStorage === "undefined") return initial;
  try {
    return { ...initial, ...JSON.parse(sessionStorage.getItem(key) ?? "{}") };
  } catch {
    return initial;
  }
}

/** `useState` kept for the visit under `key`, so a choice survives a reload. */
export function useSessionState<T extends object>(key: string, initial: T) {
  const [state, setState] = useState(() => savedState(key, initial));
  const save = (next: T) => {
    sessionStorage.setItem(key, JSON.stringify(next));
    setState(next);
  };
  return [state, save] as const;
}
