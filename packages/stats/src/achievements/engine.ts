/**
 * Awards: every achievement evaluated once over all the facts.
 *
 * Each achievement walks the results in date order and dates its own awards, using only
 * data up to that date (see `Achievement` in core). That is what keeps a new day from
 * revoking an award or moving its day, and a shared test checks it for every registered
 * achievement. The engine keeps one award per player, tier or period, by kind: the
 * earliest. Why one pass and not a replay or a stored ledger: ADR-007.
 *
 * @see docs/adr/007-badges-in-the-browser.md
 * @see docs/research/03-scoring-stats-achievements.md
 */
import type { Achievement, Award, Facts } from "@cheap-pop/core";

/** An award, with the achievement it is for. */
export interface EarnedAward extends Award {
  achievement: string;
}

/** What makes two awards the same: one per player, per tier or per period, by kind. */
function awardKey(achievement: Achievement, award: Award): string {
  const per = {
    once: "",
    tiered: `|${award.tier ?? 0}`,
    perPeriod: `|${award.earnedOn}`,
  }[achievement.kind];
  return `${achievement.id}|${award.player}${per}`;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Every award earned in `facts`, in the order earned.
 *
 * @throws If two achievements share an ID.
 */
export function earnAwards(facts: Facts, achievements: readonly Achievement[]): EarnedAward[] {
  const ids = achievements.map((achievement) => achievement.id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) throw new Error(`Two achievements have the id "${repeated}".`);

  const earliest = new Map<string, EarnedAward>();
  for (const achievement of achievements) {
    for (const award of achievement.evaluate(facts)) {
      const key = awardKey(achievement, award);
      const held = earliest.get(key);
      if (!held || award.earnedOn < held.earnedOn) {
        earliest.set(key, { ...award, achievement: achievement.id });
      }
    }
  }
  return [...earliest.values()].toSorted(
    (a, b) =>
      compare(a.earnedOn, b.earnedOn) ||
      compare(a.achievement, b.achievement) ||
      compare(a.player, b.player) ||
      (a.tier ?? 0) - (b.tier ?? 0),
  );
}
