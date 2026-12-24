"use client";

import type { Result } from "@cheap-pop/core";
import { useEffect } from "react";
import { MANIFEST_FILE } from "@cheap-pop/schema";
import type { Loaded } from "@/lib/data/use-data";
import { useSiteData } from "@/lib/data/site-data";

export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="font-medium">{title}</p>
      <div className="mt-1 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

/**
 * What to show while data loads, after it failed or when it holds no results yet, or `null`
 * once there is something to show. Keeps that wording the same on every page, and spares
 * each page from handling data with players but no results.
 */
export function pendingView<T extends { results: readonly Result[] }>(
  state: Loaded<T>,
): React.ReactNode {
  if (state.status === "loading") {
    return <p className="text-sm text-muted-foreground">Loading scores…</p>;
  }
  if (state.status === "error") {
    if (state.error.kind === "missing" && state.error.file === MANIFEST_FILE) {
      return <Notice title="No scores yet">Nothing has been published. Check back soon.</Notice>;
    }
    return (
      <div role="alert">
        <Notice title="The scores could not be shown">{state.error.message}</Notice>
      </div>
    );
  }
  if (state.data.results.length === 0) {
    return <Notice title="No scores yet">Nobody has posted a result so far.</Notice>;
  }
  return null;
}

/**
 * Its children once the site's data is ready, and the pending view until then. The children
 * read the data with `useReadySiteData`, so their hooks run only once it is there and no page
 * checks the state itself.
 */
export function WhenReady({ children }: { children: React.ReactNode }) {
  return (
    pendingView(useSiteData()) ?? (
      <>
        {children}
        <ScrollToSection />
      </>
    )
  );
}

/**
 * Scrolls to the section the address names (`#leaderboard`) once the page is drawn: the browser
 * looks for it on arrival, before the data is in and the section exists.
 */
function ScrollToSection() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);
  return null;
}
