/**
 * The awards engine: every badge evaluated once over all the facts. The badges
 * themselves are in `badges/`, one file each.
 *
 * Each badge walks the results in date order and dates its own awards, using only
 * data up to that date (see `Badge` in core). That is what keeps a new day from
 * revoking an award or moving its day, and a shared test checks it for every registered
 * badge. The engine keeps one award per player, tier or period, by kind: the
 * earliest. Why one pass and not a replay or a stored ledger: ADR-007.
 *
 * @see docs/adr/007-badges-in-the-browser.md
 * @see docs/research/03-scoring-stats-achievements.md
 */
import { compareText, type Badge, type Award, type Facts } from "@cheap-pop/core";

/** An award, with the badge it is for. */
export interface EarnedAward extends Award {
  badge: string;
}

/** What makes two awards the same: one per player, per tier or per period, by kind. */
function awardKey(badge: Badge, award: Award): string {
  const per = {
    once: "",
    tiered: `|${award.tier ?? 0}`,
    perPeriod: `|${award.earnedOn}`,
  }[badge.kind];
  return `${badge.id}|${award.player}${per}`;
}

/**
 * Every award earned in `facts`, in the order earned.
 *
 * @throws If two badges share an ID.
 */
export function earnAwards(facts: Facts, badges: readonly Badge[]): EarnedAward[] {
  const ids = badges.map((badge) => badge.id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) throw new Error(`Two badges have the id "${repeated}".`);

  const earliest = new Map<string, EarnedAward>();
  for (const badge of badges) {
    for (const award of badge.evaluate(facts)) {
      const key = awardKey(badge, award);
      const held = earliest.get(key);
      if (!held || award.earnedOn < held.earnedOn) {
        earliest.set(key, { ...award, badge: badge.id });
      }
    }
  }
  return [...earliest.values()].toSorted(
    (a, b) =>
      compareText(a.earnedOn, b.earnedOn) ||
      compareText(a.badge, b.badge) ||
      compareText(a.player, b.player) ||
      (a.tier ?? 0) - (b.tier ?? 0),
  );
}
