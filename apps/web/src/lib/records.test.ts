import type { Facts, Result } from "@cheap-pop/core";
import { getGame } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import { heldRecordsIn } from "./records";

const result = (game: string, date: string, perfect: boolean): Result => ({
  date,
  game,
  puzzle: date,
  player: "p_ann",
  raw: "",
  points: perfect ? 100 : 50,
  solved: true,
  perfect,
});
const facts = (results: Result[]): Facts => ({
  results,
  chatDays: [],
  context: { players: [], games: [] },
});

describe("heldRecordsIn", () => {
  const connections = getGame("connections");
  if (!connections) throw new Error("No Connections");

  test("counts only that game's results", () => {
    const held = heldRecordsIn(
      facts([
        result("connections", "2026-12-01", true),
        result("the-loop", "2026-12-02", true),
        result("connections", "2026-12-03", true),
        result("the-loop", "2026-12-04", true),
        result("the-loop", "2026-12-05", true),
      ]),
      connections,
    );
    expect(held.map(({ record, holders }) => [record.id, holders.at(-1)?.value])).toEqual([
      ["perfect-run", 2],
    ]);
  });

  test("leaves out a record nobody holds", () => {
    expect(heldRecordsIn(facts([result("connections", "2026-12-01", false)]), connections)).toEqual(
      [],
    );
  });
});
