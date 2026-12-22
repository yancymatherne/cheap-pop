"use client";

/**
 * The site's data, loaded once for the whole app and shared through context: every page
 * reads it with `useSiteData()` instead of loading it and passing lookups down. It is
 * read-only, so a context is enough; there is nothing to dispatch.
 */
import {
  Temporal,
  byId,
  type GameId,
  type IsoDate,
  type Player,
  type PlayerId,
  type Result,
} from "@cheap-pop/core";
import { games as gameDefs } from "@cheap-pop/games";
import type { Manifest } from "@cheap-pop/schema";
import {
  contenderHistory,
  currentReign,
  latestDate,
  mainEvent,
  titleHistory,
  type ContenderDay,
  type RecordHolders,
  type Reign,
  type MainEvent,
} from "@cheap-pop/stats";
import { createContext, use } from "react";
import { shownAwards, type ShownAward } from "./awards";
import { api } from "./data/client";
import { useData, type Loaded } from "./data/use-data";
import { siteFacts } from "./facts";
import { heldRecords, heldRecordsIn } from "./records";

type Game = Manifest["games"][number];

/** The published data and everything worked out from it once per load. */
export interface SiteData {
  readonly manifest: Readonly<Manifest>;
  readonly results: readonly Result[];
  readonly players: ReadonlyMap<PlayerId, Player>;
  readonly games: ReadonlyMap<string, Game>;
  /** A game's name, or its ID for a game the manifest does not list. */
  readonly gameName: (game: GameId) => string;
  /** The newest puzzle date in the data, which "this week" and how dates read go by. */
  readonly latest: IsoDate;
  /** Every player's awards, newest first (ADR-007). */
  readonly awards: readonly ShownAward[];
  /** Every record with a holder. */
  readonly records: readonly RecordHolders[];
  /** The records held within each game, by its ID; a game nobody holds one in is left out. */
  readonly recordsByGame: ReadonlyMap<GameId, readonly RecordHolders[]>;
  /** Every reign, oldest first (ADR-008). */
  readonly reigns: readonly Reign[];
  /** The champion now, if the belt is held. */
  readonly champion?: PlayerId;
  /** The newest day's main event: tonight's title defense, or a battle royal for a vacant belt. */
  readonly main?: MainEvent;
  /** Each full day's number one contender, oldest first (ADR-008 rule 8). */
  readonly contenders: readonly ContenderDay[];
  /** The number one contender of the last full day, the day before the newest date, if any. */
  readonly contender?: PlayerId;
}

/** Loads the manifest, every result and the chat counts, and works out what every page shares. */
async function loadSiteData(): Promise<SiteData> {
  const [manifest, results, chatDays] = await Promise.all([
    api.getManifest(),
    api.getResults(),
    api.getChatDays(),
  ]);
  const facts = siteFacts(results, chatDays, manifest);
  const reigns = titleHistory(results);
  const champion = currentReign(reigns)?.player;
  const main = mainEvent(results, reigns);
  const latest = latestDate(results);
  const games = byId(manifest.games);
  const contenders = contenderHistory(results);
  const last = contenders.at(-1);
  const contender =
    last && last.date === Temporal.PlainDate.from(latest).subtract({ days: 1 }).toString()
      ? last.player
      : undefined;
  return {
    manifest,
    results,
    players: byId(manifest.players),
    games,
    gameName: (game) => games.get(game)?.name ?? game,
    latest,
    awards: shownAwards(facts),
    records: heldRecords(facts),
    recordsByGame: new Map(
      gameDefs.flatMap((game) => {
        const held = heldRecordsIn(facts, game);
        return held.length > 0 ? [[game.id, held] as const] : [];
      }),
    ),
    reigns,
    ...(champion && { champion }),
    ...(main && { main }),
    contenders,
    ...(contender && { contender }),
  };
}

const SiteContext = createContext<Loaded<SiteData> | undefined>(undefined);

/** Loads the site's data once, for every page under it. */
export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  // useData keeps one state object until the load settles, so consumers rerender only then.
  const state = useData(loadSiteData);
  return <SiteContext value={state}>{children}</SiteContext>;
}

/**
 * Where the site's data stands: loading, failed, or ready with everything worked out.
 *
 * @throws Outside a {@link SiteDataProvider}.
 */
export function useSiteData(): Loaded<SiteData> {
  const state = use(SiteContext);
  if (!state) throw new Error("useSiteData needs a SiteDataProvider above it.");
  return state;
}

/** The site's data once loaded, or nothing: for a component that may render before or without it. */
export function useLoadedSiteData(): SiteData | undefined {
  const state = use(SiteContext);
  return state?.status === "ready" ? state.data : undefined;
}

/** The site's data, for a component that only renders once a page has it. */
export function useReadySiteData(): SiteData {
  const state = useSiteData();
  if (state.status !== "ready") throw new Error("The site's data is not loaded yet.");
  return state.data;
}
