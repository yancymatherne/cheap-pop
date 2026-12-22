import { byId, type Badge, type Facts, type IsoDate, type PlayerId } from "@cheap-pop/core";
import { allBadges, earnAwards, type EarnedAward } from "@cheap-pop/stats";
import { roman } from "./format";

/** An award with the badge it is for, ready to show. */
export interface ShownAward extends EarnedAward {
  definition: Badge;
  /** The badge's name, with its tier for a tiered one: "Workhorse II". */
  title: string;
}

/**
 * A badge's name, with a tiered award's tier in roman numerals, joined by a no-break space so
 * the tier never wraps onto a line of its own.
 */
export const awardTitle = (definition: Badge, tier: number | undefined): string =>
  definition.kind === "tiered" && tier !== undefined
    ? `${definition.name}\u00A0${roman(tier)}`
    : definition.name;

/** Every player's awards, newest first. */
export function shownAwards(facts: Facts): ShownAward[] {
  const definitions = byId(allBadges);
  const shown: ShownAward[] = [];
  for (const award of earnAwards(facts, allBadges)) {
    // Every award comes from one of `allBadges`, so each has its definition.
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

/** A player's hold on a badge: their highest tier, how many awards, and the day of the newest. */
export interface BadgeHolder {
  definition: Badge;
  player: PlayerId;
  /** The highest tier reached, for a tiered badge. */
  tier: number | undefined;
  awardCount: number;
  /** When they earned their highest tier, or their latest award of any other badge. */
  since: IsoDate;
}

/**
 * Who holds each badge, by badge ID: each player once, the highest tier first, then the most
 * awards, then whoever earned it first.
 *
 * @param awards - Every award, in any order.
 */
export function badgeHolders(awards: readonly ShownAward[]): Map<string, BadgeHolder[]> {
  const holders = new Map<string, Map<PlayerId, BadgeHolder>>();
  for (const award of awards) {
    const byPlayer = holders.get(award.badge) ?? new Map<PlayerId, BadgeHolder>();
    holders.set(award.badge, byPlayer);
    const held = byPlayer.get(award.player);
    const higher = (award.tier ?? 0) > (held?.tier ?? 0);
    const later = !held || (award.tier === held.tier && award.earnedOn > held.since);
    byPlayer.set(award.player, {
      definition: award.definition,
      player: award.player,
      tier: higher ? award.tier : held?.tier,
      awardCount: (held?.awardCount ?? 0) + 1,
      since: higher || later ? award.earnedOn : held.since,
    });
  }
  return new Map(
    [...holders].map(([badge, byPlayer]) => [
      badge,
      [...byPlayer.values()].toSorted(
        (a, b) =>
          (b.tier ?? 0) - (a.tier ?? 0) ||
          b.awardCount - a.awardCount ||
          a.since.localeCompare(b.since),
      ),
    ]),
  );
}

/** One card: an award, and everyone who earned the same badge and tier that day. */
export interface BadgeCard {
  award: ShownAward;
  earners: PlayerId[];
}

/**
 * The newest awards as at most `shown` cards: a badge and tier earned by several players on one
 * day is one card, naming them all.
 */
export function badgeCards(awards: readonly ShownAward[], shown: number): BadgeCard[] {
  const cards = new Map<string, BadgeCard>();
  for (const award of awards) {
    const key = `${award.badge}|${award.tier ?? 0}|${award.earnedOn}`;
    const card = cards.get(key);
    if (card) card.earners.push(award.player);
    else if (cards.size < shown) cards.set(key, { award, earners: [award.player] });
  }
  return [...cards.values()];
}
