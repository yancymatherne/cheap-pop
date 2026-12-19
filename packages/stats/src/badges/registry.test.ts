/**
 * The rule every badge must keep: new data never revokes an award or moves its day.
 * The engine evaluates each badge once over everything (ADR-007), so this test, not
 * the engine, is what holds every registered badge to the rule.
 */
import { Temporal, defineBadge, type Badge, type Facts, type Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { earnAwards, type EarnedAward } from "../awards";
import { badges } from "./index";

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

describe("every registered badge", () => {
  const facts = season();

  test.each(badges.map((badge) => [badge.id, badge] as const))(
    "%s: new data never revokes an award or moves its day",
    (_id, badge) => {
      expect(revokedAwards(facts, badge)).toEqual([]);
    },
  );

  test.each(badges.map((badge) => [badge.id, badge] as const))(
    "%s: the season earns it, so the check above is not vacuous",
    (_id, badge) => {
      expect(earnAwards(facts, [badge]).length).toBeGreaterThan(0);
    },
  );
});

test("the check catches a badge judged by the latest day", () => {
  // Whoever has the most points so far, dated on the latest day: it moves as data grows.
  const leader = defineBadge({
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
