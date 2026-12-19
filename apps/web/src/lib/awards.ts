import type { Achievement, PlayerId, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { achievements, earnAwards, type EarnedAward } from "@cheap-pop/stats";
import { roman } from "./format";

/** An award with the achievement it is for, ready to show. */
export interface ShownAward extends EarnedAward {
  definition: Achievement;
  /** The badge's name, with its rank for a tiered one: "On Fire II". */
  title: string;
}

/** A badge's name, with a tiered award's rank in roman numerals. */
export const awardTitle = (definition: Achievement, tier: number | undefined): string =>
  definition.kind === "tiered" && tier !== undefined
    ? `${definition.name} ${roman(tier)}`
    : definition.name;

/** Every award, newest first, per results list: the data client keeps one list per data load. */
const computed = new WeakMap<readonly Result[], ShownAward[]>();

/** Every player's awards, newest first, computed once per data load (ADR-007). */
function allAwards(
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
): ShownAward[] {
  const cached = computed.get(results);
  if (cached) return cached;
  const byId = new Map(achievements.map((achievement) => [achievement.id, achievement]));
  const facts = {
    results: [...results],
    chatDays: [],
    context: { players: manifest.players, games: manifest.games },
  };
  const shown = earnAwards(facts, achievements)
    .map((award) => {
      const definition = byId.get(award.achievement)!;
      return Object.assign(award, { definition, title: awardTitle(definition, award.tier) });
    })
    .toReversed();
  computed.set(results, shown);
  return shown;
}

/**
 * A player's awards, newest first. Chat stats are not loaded yet, so no achievement that
 * counts chat can be earned here; the badge set (#222) loads them when one needs them.
 */
export function playerAwards(
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
  player: PlayerId,
): ShownAward[] {
  return allAwards(results, manifest).filter((award) => award.player === player);
}
