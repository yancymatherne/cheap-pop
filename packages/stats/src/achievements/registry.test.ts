/**
 * The rule every achievement must keep: new data never revokes an award or moves its day.
 * The engine evaluates each achievement once over everything (ADR-007), so this test, not
 * the engine, is what holds every registered achievement to the rule.
 */
import {
  Temporal,
  defineAchievement,
  type Achievement,
  type Facts,
  type Result,
} from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { earnAwards, type EarnedAward } from "./engine";
import { achievements } from "./index";

/** An award as one comparable string. */
const key = (award: EarnedAward) => JSON.stringify(award);

/** Total points. */
const total = (list: readonly Result[]) => list.reduce((n, r) => n + r.points, 0);

/**
 * The awards earned from the facts up to some day that the full run does not keep as they
 * are: an award revoked, or its day or detail changed. Empty when the achievement keeps the rule.
 */
function revokedAwards(facts: Facts, achievement: Achievement): EarnedAward[] {
  const full = new Set(earnAwards(facts, [achievement]).map(key));
  const days = [...new Set(facts.results.map((result) => result.date))].toSorted();
  return days.flatMap((day) => {
    const known: Facts = {
      ...facts,
      results: facts.results.filter((result) => result.date <= day),
      chatDays: facts.chatDays.filter((chatDay) => chatDay.date <= day),
    };
    return earnAwards(known, [achievement]).filter((award) => !full.has(key(award)));
  });
}

const GAMES = ["geosports", "maptap", "connections"];
const PLAYERS = ["p_ann", "p_ben", "p_cat", "p_dan"];

/**
 * A made-up season of 120 days: Ann plays every day, the others skip days in patterns, and
 * points, solves and perfects vary, so streaks, wins and tiers all come up.
 */
function season(): Facts {
  const results: Result[] = [];
  for (let n = 0; n < 120; n++) {
    const date = Temporal.PlainDate.from("2026-09-01").add({ days: n }).toString();
    for (const [p, player] of PLAYERS.entries()) {
      if (p > 0 && (n * 7 + p * 13) % (4 + p) === 0) continue;
      for (const [g, game] of GAMES.entries()) {
        if ((n + p + g) % 3 === 0 && g > 0) continue;
        const points = (n * 37 + p * 53 + g * 11) % 101;
        results.push({
          date,
          game,
          puzzle: date,
          player,
          raw: `${points}`,
          points,
          solved: points > 10,
          perfect: points === 100,
        });
      }
    }
  }
  const chatDays = results
    .filter((result) => result.game === "geosports")
    .map((result) => ({ date: result.date, player: result.player, messages: 2, media: 1 }));
  return { results, chatDays, context: { players: [], games: [] } };
}

describe("every registered achievement", () => {
  const facts = season();

  test.each(achievements.map((achievement) => [achievement.id, achievement] as const))(
    "%s: new data never revokes an award or moves its day",
    (_id, achievement) => {
      expect(revokedAwards(facts, achievement)).toEqual([]);
    },
  );

  test.each(achievements.map((achievement) => [achievement.id, achievement] as const))(
    "%s: the season earns it, so the check above is not vacuous",
    (_id, achievement) => {
      expect(earnAwards(facts, [achievement]).length).toBeGreaterThan(0);
    },
  );
});

test("the check catches an achievement judged by the latest day", () => {
  // Whoever has the most points so far, dated on the latest day: it moves as data grows.
  const leader = defineAchievement({
    id: "leader",
    name: "Leader",
    icon: "👑",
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
