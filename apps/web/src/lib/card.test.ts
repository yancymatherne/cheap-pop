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

  test("lists every game, the most recent results first, then the most recently played", () => {
    expect(card.map(({ game, recent, last }) => [game.id, recent, last])).toEqual([
      ["wordle", 3, "2026-12-08"],
      ["strands", 2, "2026-12-01"],
      ["framed", 0, "2026-11-08"],
      ["worldle", 0, "2026-10-01"],
      ["costcodle", 0, undefined],
    ]);
  });

  test("lists who played on the data's last day, in the players' order", () => {
    expect(card.map(({ played }) => played.map((player) => player.id))).toEqual([
      ["p_mel0001", "p_dave001"],
      [],
      [],
      [],
      [],
    ]);
  });
});
