import type { Result } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { theCard } from "./card";

const result = (game: string, date: string, player = "p_dave001"): Result => ({
  date,
  game,
  puzzle: date,
  player,
  raw: "",
  points: 50,
  solved: true,
  perfect: false,
});

describe("theCard", () => {
  const results = [
    result("wordle", "2026-12-08"),
    result("wordle", "2026-12-08", "p_mel0001"),
    result("wordle", "2026-12-07"),
    result("strands", "2026-11-09"),
    result("strands", "2026-12-01"),
    result("framed", "2026-11-08"),
    result("worldle", "2026-10-01"),
  ];
  const card = theCard(
    ["framed", "strands", "wordle", "worldle", "costcodle"].map((id) => ({ id })),
    ["p_mel0001", "p_dave001", "p_otter01"].map((id) => ({ id })),
    results,
    "2026-12-08",
  );

  test("puts games played in the last 30 days on, most results first, new games last", () => {
    expect(card.active.map(({ game, recent }) => [game.id, recent])).toEqual([
      ["wordle", 3],
      ["strands", 2],
      ["costcodle", 0],
    ]);
  });

  test("lists who played on the data's last day, in the players' order", () => {
    expect(card.active.map(({ played }) => played.map((player) => player.id))).toEqual([
      ["p_mel0001", "p_dave001"],
      [],
      [],
    ]);
  });

  test("retires games not played in 30 days, most recently played first", () => {
    expect(card.retired.map(({ game, last }) => ({ game: game.id, last }))).toEqual([
      { game: "framed", last: "2026-11-08" },
      { game: "worldle", last: "2026-10-01" },
    ]);
  });
});
