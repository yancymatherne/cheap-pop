"use client";

import type { Player, Result } from "@cheap-pop/core";
import { MANIFEST_FILE, type Manifest } from "@cheap-pop/schema";
import { api } from "@/lib/data/client";
import type { Loaded } from "@/lib/data/use-data";
import { playerStyle } from "@/lib/player-color";

/** Everything the basic pages show: the manifest and every result. */
export interface SiteData {
  manifest: Manifest;
  results: Result[];
}

/** Loads the manifest and all results. The data client caches both for the page's lifetime. */
export async function loadSiteData(): Promise<SiteData> {
  const [manifest, results] = await Promise.all([api.getManifest(), api.getResults()]);
  return { manifest, results };
}

export function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-4">
      <p className="font-medium">{title}</p>
      <div className="mt-1 text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

/**
 * What to show while data loads or after it failed, or `null` once it is ready.
 * Keeps the loading and error wording the same on every page.
 */
export function pendingView(state: Loaded<unknown>): React.ReactNode {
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
  return null;
}

/** A player's color dot and name. The name truncates; the color is never the only label. */
export function PlayerName({ player }: { player: Player | undefined }) {
  if (!player) return <span className="text-muted-foreground">Unknown</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className="player size-2.5 shrink-0 rounded-full bg-(--player)"
        style={playerStyle(player.color)}
      />
      <span className="truncate">{player.name}</span>
    </span>
  );
}
