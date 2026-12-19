/**
 * Awards: every achievement replayed day by day.
 *
 * On each day with data, each achievement is evaluated on the facts up to and including that
 * day, and an award is kept the first time it appears. So an award never depends on a later
 * day: new data never revokes it or moves the day it was earned, and the same data always
 * gives the same days.
 *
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

const byDate = <T extends { date: string }>(list: readonly T[]) =>
  list.toSorted((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

/**
 * Every award earned in `facts`, in the order earned.
 *
 * An award an achievement dates after the day being replayed is ignored on that day: it
 * cannot be known yet.
 *
 * @throws If two achievements share an ID.
 */
export function earnAwards(facts: Facts, achievements: readonly Achievement[]): EarnedAward[] {
  const ids = achievements.map((achievement) => achievement.id);
  const repeated = ids.find((id, index) => ids.indexOf(id) !== index);
  if (repeated) throw new Error(`Two achievements have the id "${repeated}".`);

  const results = byDate(facts.results);
  const chatDays = byDate(facts.chatDays);
  const days = [...new Set([...results, ...chatDays].map((fact) => fact.date))].toSorted();
  const held = new Map<string, EarnedAward>();
  let resultCount = 0;
  let chatCount = 0;
  for (const day of days) {
    while ((results[resultCount]?.date ?? "") === day) resultCount += 1;
    while ((chatDays[chatCount]?.date ?? "") === day) chatCount += 1;
    const known: Facts = {
      results: results.slice(0, resultCount),
      chatDays: chatDays.slice(0, chatCount),
      context: facts.context,
    };
    for (const achievement of achievements) {
      for (const award of achievement.evaluate(known)) {
        const key = awardKey(achievement, award);
        if (award.earnedOn <= day && !held.has(key)) {
          held.set(key, { ...award, achievement: achievement.id });
        }
      }
    }
  }
  return [...held.values()].toSorted(
    (a, b) =>
      (a.earnedOn < b.earnedOn ? -1 : a.earnedOn > b.earnedOn ? 1 : 0) ||
      (a.achievement < b.achievement ? -1 : a.achievement > b.achievement ? 1 : 0) ||
      (a.player < b.player ? -1 : a.player > b.player ? 1 : 0) ||
      (a.tier ?? 0) - (b.tier ?? 0),
  );
}
