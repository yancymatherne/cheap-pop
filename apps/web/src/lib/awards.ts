import { byId, type Badge, type Facts } from "@cheap-pop/core";
import { badges, earnAwards, type EarnedAward } from "@cheap-pop/stats";
import { roman } from "./format";

/** An award with the badge it is for, ready to show. */
export interface ShownAward extends EarnedAward {
  definition: Badge;
  /** The badge's name, with its tier for a tiered one: "Workhorse II". */
  title: string;
}

/** A badge's name, with a tiered award's tier in roman numerals. */
export const awardTitle = (definition: Badge, tier: number | undefined): string =>
  definition.kind === "tiered" && tier !== undefined
    ? `${definition.name} ${roman(tier)}`
    : definition.name;

/** Every player's awards, newest first. */
export function shownAwards(facts: Facts): ShownAward[] {
  const definitions = byId(badges);
  const shown: ShownAward[] = [];
  for (const award of earnAwards(facts, badges)) {
    // Every award comes from one of `badges`, so each has its definition.
    const definition = definitions.get(award.badge);
    if (definition) {
      shown.push(Object.assign(award, { definition, title: awardTitle(definition, award.tier) }));
    }
  }
  return shown.toReversed();
}

/** One badge in a player's row: the badge, and its awards, lowest tier first. */
export interface BadgeGroup {
  definition: Badge;
  awards: ShownAward[];
}

/**
 * A player's awards as a row of badges: one group per badge, newest first by its newest
 * award, so a tiered badge's tiers sit together (three trophies for Main Eventer III).
 *
 * @param awards - The player's awards, newest first, as `shownAwards` gives them.
 */
export function badgeGroups(awards: readonly ShownAward[]): BadgeGroup[] {
  const groups = new Map<string, BadgeGroup>();
  for (const award of awards) {
    const group = groups.get(award.badge);
    if (group) group.awards.unshift(award);
    else groups.set(award.badge, { definition: award.definition, awards: [award] });
  }
  return [...groups.values()];
}
