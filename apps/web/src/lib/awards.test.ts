import { defineAchievement } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { awardTitle, playerAwards } from "./awards";

const badge = (kind: "once" | "tiered" | "perPeriod") =>
  defineAchievement({ id: "streak", name: "On Fire", icon: "🔥", kind, evaluate: () => [] });

test("a tiered badge carries its rank in roman numerals; others keep their name", () => {
  expect(awardTitle(badge("tiered"), 1)).toBe("On Fire I");
  expect(awardTitle(badge("tiered"), 2)).toBe("On Fire II");
  expect(awardTitle(badge("once"), undefined)).toBe("On Fire");
  expect(awardTitle(badge("perPeriod"), 3)).toBe("On Fire");
});

test("computes awards once per results list, for every player at once", () => {
  const results = Array.from({ length: 7 }, (_, i) => ({
    date: `2026-12-0${i + 1}`,
    game: "geosports",
    puzzle: `2026-12-0${i + 1}`,
    player: "p_a",
    raw: "1",
    points: 50,
    solved: true,
    perfect: false,
  }));
  const manifest = { players: [], games: [] };

  const first = playerAwards(results, manifest, "p_a");
  expect(first.map((award) => award.title)).toEqual(["On Fire I"]);
  expect(playerAwards(results, manifest, "p_a")[0]).toBe(first[0]);
  expect(playerAwards([...results], manifest, "p_a")[0]).not.toBe(first[0]);
});
