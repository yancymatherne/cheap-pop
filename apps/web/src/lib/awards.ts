import type { Badge, PlayerId, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { badges, earnAwards, type EarnedAward } from "@cheap-pop/stats";
import { oncePerLoad, siteFacts } from "./facts";
import { roman } from "./format";

/** An award with the badge it is for, ready to show. */
export interface ShownAward extends EarnedAward {
  definition: Badge;
  /** The badge's name, with its tier for a tiered one: "On Fire II". */
  title: string;
}

/** A badge's name, with a tiered award's tier in roman numerals. */
export const awardTitle = (definition: Badge, tier: number | undefined): string =>
  definition.kind === "tiered" && tier !== undefined
    ? `${definition.name} ${roman(tier)}`
    : definition.name;

/** Every player's awards, newest first. */
const allAwards = oncePerLoad(
  (results: readonly Result[], manifest: Pick<Manifest, "players" | "games">): ShownAward[] => {
    const byId = new Map(badges.map((badge) => [badge.id, badge]));
    return earnAwards(siteFacts(results, manifest), badges)
      .map((award) => {
        const definition = byId.get(award.badge)!;
        return Object.assign(award, { definition, title: awardTitle(definition, award.tier) });
      })
      .toReversed();
  },
);

/** A player's awards, newest first. */
export function playerAwards(
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
  player: PlayerId,
): ShownAward[] {
  return allAwards(results, manifest).filter((award) => award.player === player);
}
