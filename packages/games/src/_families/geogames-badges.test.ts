import { describe, expect, test } from "vitest";
import { decemberDays, factsOf, result } from "../_fixtures/result";
import geosports from "../geosports";
import { splitEmoji } from "../_text";

const played = (game: string, date: string, tiers: string) =>
  result(game, date, { rounds: splitEmoji(tiers).map((tier) => ({ tier })) });

describe("Pinpoint", () => {
  const [pinpoint] = geosports.badges ?? [];

  test("is each GeoGame's own, with its emoji", () => {
    expect(pinpoint).toMatchObject({ id: "geosports-pinpoint", name: "Pinpoint", icon: "🏆" });
  });

  test("counts results with 3 or more of the game's own perfect rounds, with tiers at the 1st and 10th", () => {
    const [first = "", ...rest] = decemberDays(11);
    const results = [
      played("geosports", first, "🏆🏆🟢🟢🟢"),
      // Another game's emoji is not this game's perfect round.
      played("geohistory", first, "📜📜📜📜📜"),
      ...rest.map((day, i) => played("geosports", day, i % 2 ? "🏆🏆🏆🟡🟢" : "🏆🏆🏆🏆🟢")),
    ];
    expect(pinpoint?.evaluate(factsOf(results))).toEqual([
      {
        player: "p_ann",
        earnedOn: "2026-12-02",
        tier: 1,
        detail: "3+ perfect rounds in GeoSports",
      },
      {
        player: "p_ann",
        earnedOn: "2026-12-11",
        tier: 2,
        detail: "3+ perfect rounds in GeoSports, 10 times",
      },
    ]);
  });
});
