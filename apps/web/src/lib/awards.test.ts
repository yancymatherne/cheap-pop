import { defineBadge } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { awardTitle, badgeGroups, shownAwards } from "./awards";

const badge = (kind: "once" | "tiered" | "perPeriod") =>
  defineBadge({ id: "streak", name: "Workhorse", icon: "🐴", kind, evaluate: () => [] });

test("a tiered badge carries its tier in roman numerals; others keep their name", () => {
  expect(awardTitle(badge("tiered"), 1)).toBe("Workhorse I");
  expect(awardTitle(badge("tiered"), 2)).toBe("Workhorse II");
  expect(awardTitle(badge("once"), undefined)).toBe("Workhorse");
  expect(awardTitle(badge("perPeriod"), 3)).toBe("Workhorse");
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
    "Workhorse II 2026-11-30",
    "Monster Heel 2026-11-30",
    "Cream of the Crop II 2026-11-29",
    "Workhorse I 2026-11-07",
    "Main Eventer I 2026-11-01",
    "Cream of the Crop I 2026-11-01",
  ]);
});

test("a player's badges as a row: newest badge first, a tiered badge's tiers together and in order", () => {
  const tiered = defineBadge({
    id: "belt",
    name: "Belt",
    icon: "🏆",
    kind: "tiered",
    evaluate: () => [],
  });
  const once = defineBadge({
    id: "bell",
    name: "Bell",
    icon: "🔔",
    kind: "once",
    evaluate: () => [],
  });
  const shown = (definition: typeof once, earnedOn: string, tier?: number) => ({
    badge: definition.id,
    player: "p_a",
    earnedOn,
    ...(tier && { tier }),
    definition,
    title: awardTitle(definition, tier),
  });
  // Newest first, as shownAwards gives them.
  const awards = [
    shown(tiered, "2026-12-04", 2),
    shown(once, "2026-11-17"),
    shown(tiered, "2026-09-11", 1),
  ];

  expect(badgeGroups(awards).map((group) => group.awards.map((award) => award.title))).toEqual([
    ["Belt I", "Belt II"],
    ["Bell"],
  ]);
});
