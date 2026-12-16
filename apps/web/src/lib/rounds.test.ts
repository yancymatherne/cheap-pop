import type { Result, Round } from "@cheap-pop/core";
import { getGame, splitEmoji } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import { roundAverages } from "./rounds";

const result = (game: string, rounds?: Round[]): Result => ({
  date: "2026-12-07",
  game,
  puzzle: "2026-12-07",
  player: "p_dave001",
  raw: "",
  points: 50,
  solved: true,
  perfect: false,
  ...(rounds && { rounds }),
});
const tiers = (game: string, line: string) =>
  result(
    game,
    splitEmoji(line).map((tier) => ({ tier })),
  );
const view = (id: string) => {
  const rounds = getGame(id)?.rounds;
  if (!rounds) throw new Error(`${id} has no rounds view`);
  return rounds;
};

describe("roundAverages", () => {
  test("GeoGames: the share of rounds at 90 or more", () => {
    const results = [
      tiers("geosports", "🟡🟢🏆🔴⚫"),
      tiers("geosports", "🟢🟢🏆🟢🟡"),
      tiers("geosports", "🟡🟢🟢🟡🟡"),
      tiers("geosports", "🟡🟢🟢🟡🟡"),
    ];
    expect(roundAverages(results, view("geosports"))).toEqual([25, 100, 100, 25, 0]);
  });

  test("MapTap: the average score out of 100", () => {
    const results = [
      result("maptap", [
        { value: 90, max: 100 },
        { value: 70, max: 100 },
      ]),
      result("maptap", [
        { value: 80, max: 100 },
        { value: 40, max: 100 },
      ]),
    ];
    expect(roundAverages(results, view("maptap"))).toEqual([85, 55]);
  });

  test("Tightrope: the share answered right", () => {
    const results = [tiers("tightrope", "✅💔"), tiers("tightrope", "✅✅")];
    expect(roundAverages(results, view("tightrope"))).toEqual([100, 50]);
  });

  test("Krillion: the average of each tier's points", () => {
    const results = [tiers("krillion", "🏮🫧"), tiers("krillion", "🐟⬛")];
    expect(roundAverages(results, view("krillion"))).toEqual([57.5, 5]);
  });

  test("leaves out results without rounds, and positions nothing reached", () => {
    expect(
      roundAverages([tiers("tightrope", "✅"), result("tightrope")], view("tightrope")),
    ).toEqual([100]);
    expect(roundAverages([], view("tightrope"))).toEqual([]);
  });
});
