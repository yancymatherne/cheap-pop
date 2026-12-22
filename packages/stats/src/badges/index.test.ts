import { games } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import { badgesByGame, gameBadges } from "./index";

describe("badgesByGame", () => {
  test("gives each game its Perfect badge first, then its own", () => {
    for (const game of games) {
      expect(badgesByGame.get(game.id)?.map((badge) => badge.id)).toEqual([
        `perfect-${game.id}`,
        ...(game.badges ?? []).map((badge) => badge.id),
      ]);
    }
  });

  test("is every game badge, each once", () => {
    expect([...badgesByGame.values()].flat()).toEqual(gameBadges);
    expect(new Set(gameBadges).size).toBe(gameBadges.length);
  });
});
