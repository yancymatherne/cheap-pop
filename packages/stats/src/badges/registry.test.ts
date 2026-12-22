/**
 * The rule every badge must keep: new data never revokes an award or moves its day.
 * The engine evaluates each badge once over everything (ADR-007), so this test, not
 * the engine, is what holds every registered badge to the rule.
 */
import { defineBadge, type Badge, type Facts, type Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { earnAwards, type EarnedAward } from "../awards";
import { season } from "../fixtures/season";
import { allBadges } from "./index";

/** An award as one comparable string. */
const key = (award: EarnedAward) => JSON.stringify(award);

/** Total points. */
const total = (list: readonly Result[]) => list.reduce((n, r) => n + r.points, 0);

/**
 * The awards earned from the facts up to some day that the full run does not keep as they
 * are: an award revoked, or its day or detail changed. Empty when the badge keeps the rule.
 */
function revokedAwards(facts: Facts, badge: Badge): EarnedAward[] {
  const full = new Set(earnAwards(facts, [badge]).map(key));
  const days = [...new Set(facts.results.map((result) => result.date))].toSorted();
  return days.flatMap((day) => {
    const known: Facts = {
      ...facts,
      results: facts.results.filter((result) => result.date <= day),
      chatDays: facts.chatDays.filter((chatDay) => chatDay.date <= day),
    };
    return earnAwards(known, [badge]).filter((award) => !full.has(key(award)));
  });
}

describe("every registered badge", () => {
  const facts = season();

  test.each(allBadges.map((badge) => [badge.id, badge] as const))(
    "%s: new data never revokes an award or moves its day",
    (_id, badge) => {
      expect(revokedAwards(facts, badge)).toEqual([]);
    },
  );

  test.each(allBadges.map((badge) => [badge.id, badge] as const))(
    "%s: the season earns it, so the check above is not vacuous",
    (_id, badge) => {
      expect(earnAwards(facts, [badge]).length).toBeGreaterThan(0);
    },
  );
});

test("no two badges share an icon, so a badge row tells them apart", () => {
  const icons = allBadges.map((badge) => badge.icon);
  expect(icons.filter((icon, index) => icons.indexOf(icon) !== index)).toEqual([]);
});

test("every badge's rule is one sentence, for the badges page", () => {
  const unruly = allBadges.filter(
    ({ rule }) => !/^[A-Z0-9].*\.$/u.test(rule) || /\. [A-Z]/u.test(rule) || rule.length > 120,
  );
  expect(unruly.map(({ id, rule }) => `${id}: ${rule}`)).toEqual([]);
});

test("the check catches a badge judged by the latest day", () => {
  // Whoever has the most points so far, dated on the latest day: it moves as data grows.
  const leader = defineBadge({
    id: "leader",
    name: "Leader",
    icon: "👑",
    rule: "A test badge.",
    kind: "once",
    evaluate({ results }) {
      const totals = Map.groupBy(results, (r) => r.player);
      const [best] = [...totals].toSorted(([, a], [, b]) => total(b) - total(a));
      const latest = results
        .map((r) => r.date)
        .toSorted()
        .at(-1);
      return best && latest ? [{ player: best[0], earnedOn: latest }] : [];
    },
  });

  expect(revokedAwards(season(), leader).length).toBeGreaterThan(0);
});
