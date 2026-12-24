"use client";

import { useEffect, useState } from "react";
import { DataError } from "./client";

/** Where a load stands. */
export type Loaded<T> =
  | { status: "loading" }
  | { status: "ready"; data: T }
  | { status: "error"; error: DataError };

/** A failure to show to a visitor: a load's own, or a bug in the site, which is also logged. */
function asDataError(error: unknown): DataError {
  if (error instanceof DataError) return error;
  console.error(error);
  return new DataError("failed", "", "Something went wrong while working out the scores.", {
    cause: error,
  });
}

/**
 * Runs a load once the page is in the browser and reports how it went.
 *
 * @param load - Must keep the same identity between renders: define it outside the component.
 */
export function useData<T>(load: () => Promise<T>): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({ status: "loading" });

  useEffect(() => {
    let current = true;
    const run = async () => {
      try {
        const data = await load();
        if (current) setState({ status: "ready", data });
      } catch (error) {
        if (current) setState({ status: "error", error: asDataError(error) });
      }
    };
    void run();
    return () => {
      current = false;
    };
  }, [load]);

  return state;
}
