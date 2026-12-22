import { defineBadge } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { awardTitle, badgeGroups, badgeHolders, shownAwards, type ShownAward } from "./awards";

const badge = (kind: "once" | "tiered" | "perPeriod") =>
  defineBadge({
    id: "streak",
    name: "Workhorse",
    icon: "🐴",
    rule: "A test badge.",
    kind,
    evaluate: () => [],
  });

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
    rule: "A test badge.",
    kind: "tiered",
    evaluate: () => [],
  });
  const once = defineBadge({
    id: "bell",
    name: "Bell",
    icon: "🔔",
    rule: "A test badge.",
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

/** An award of `definition` to `player`, shaped as `shownAwards` gives it. */
const awardOf = (
  definition: ShownAward["definition"],
  player: string,
  earnedOn: string,
  tier?: number,
): ShownAward => ({
  badge: definition.id,
  player,
  earnedOn,
  ...(tier && { tier }),
  definition,
  title: awardTitle(definition, tier),
});

test("a badge's holders: each player once, highest tier first, then most awards, then earliest", () => {
  const tiered = defineBadge({
    id: "belt",
    name: "Belt",
    icon: "🏆",
    rule: "A test badge.",
    kind: "tiered",
    evaluate: () => [],
  });
  const repeated = defineBadge({
    id: "week",
    name: "Week",
    icon: "📅",
    rule: "A test badge.",
    kind: "perPeriod",
    evaluate: () => [],
  });
  const holders = badgeHolders([
    awardOf(tiered, "p_a", "2026-12-04", 2),
    awardOf(tiered, "p_b", "2026-10-01", 1),
    awardOf(tiered, "p_a", "2026-09-11", 1),
    awardOf(tiered, "p_c", "2026-09-30", 1),
    awardOf(repeated, "p_b", "2026-10-05"),
    awardOf(repeated, "p_a", "2026-10-12"),
    awardOf(repeated, "p_a", "2026-10-19"),
  ]);

  expect(holders.get("belt")).toEqual([
    { definition: tiered, player: "p_a", tier: 2, awardCount: 2, since: "2026-12-04" },
    { definition: tiered, player: "p_c", tier: 1, awardCount: 1, since: "2026-09-30" },
    { definition: tiered, player: "p_b", tier: 1, awardCount: 1, since: "2026-10-01" },
  ]);
  expect(holders.get("week")).toEqual([
    { definition: repeated, player: "p_a", tier: undefined, awardCount: 2, since: "2026-10-19" },
    { definition: repeated, player: "p_b", tier: undefined, awardCount: 1, since: "2026-10-05" },
  ]);
  expect(holders.has("nobody")).toBe(false);
});
