import { defineBadge } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { awardTitle, shownAwards } from "./awards";

const badge = (kind: "once" | "tiered" | "perPeriod") =>
  defineBadge({ id: "streak", name: "On Fire", icon: "🔥", kind, evaluate: () => [] });

test("a tiered badge carries its tier in roman numerals; others keep their name", () => {
  expect(awardTitle(badge("tiered"), 1)).toBe("On Fire I");
  expect(awardTitle(badge("tiered"), 2)).toBe("On Fire II");
  expect(awardTitle(badge("once"), undefined)).toBe("On Fire");
  expect(awardTitle(badge("perPeriod"), 3)).toBe("On Fire");
});

test("every player's awards, newest first, each titled", () => {
  const results = Array.from({ length: 30 }, (_, i) => ({
    date: `2026-11-${String(i + 1).padStart(2, "0")}`,
    game: "geosports",
    puzzle: `2026-11-${String(i + 1).padStart(2, "0")}`,
    player: "p_a",
    raw: "1",
    points: 50,
    solved: true,
    perfect: false,
  }));
  const facts = { results, chatDays: [], context: { players: [], games: [] } };

  expect(shownAwards(facts).map((award) => `${award.title} ${award.earnedOn}`)).toEqual([
    "On Fire II 2026-11-30",
    "Cream of the Crop II 2026-11-29",
    "Undisputed 2026-11-28",
    "On Fire I 2026-11-07",
    "Monster Heel 2026-11-07",
    "Main Eventer I 2026-11-01",
    "Cream of the Crop I 2026-11-01",
  ]);
});
