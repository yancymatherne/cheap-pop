import { describe, expect, expectTypeOf, test } from "vitest";
import { defineGame, type GameDef, type GameFamily, type Share } from "./define";

const base: GameDef = {
  id: "example-game",
  name: "Example Game",
  url: "https://example.com/play",
  tags: ["guesses"],
  puzzle: { kind: "numbered", epoch: "2026-01-01", epochNumber: 1 },
  better: "lower",
  parse: () => [],
  points: { v: 1, of: () => 50 },
  score: { label: "guesses", of: (result) => result.attempts },
  botch: () => false,
};

// The pattern documented in the README: one function holds what the family shares,
// and each game supplies what differs.
const scoreOutOf: GameFamily<{ id: string; name: string; url: string; max: number }> = (config) =>
  defineGame({
    id: config.id,
    name: config.name,
    url: config.url,
    tags: ["score"],
    puzzle: { kind: "dated" },
    better: "higher",
    parse: () => [],
    points: { v: 1, of: (share) => (Number(share.raw) / config.max) * 100 },
    score: { label: "score", max: config.max, of: () => undefined },
    botch: (share) => Number(share.raw) < config.max * 0.4,
  });

const invalid: [string, Partial<GameDef>, string][] = [
  ["an id with capitals", { id: "ExampleGame" }, "the id must be"],
  ["an id with an underscore", { id: "example_game" }, "the id must be"],
  ["an empty name", { name: "  " }, "the name is empty"],
  ["an http link", { url: "http://example.com" }, "the url must be an https link"],
  ["a link that is not a URL", { url: "example.com" }, "the url must be an https link"],
  [
    "an epoch that is not a date",
    { puzzle: { kind: "numbered", epoch: "June 19" } },
    "the epoch must be a date",
  ],
  [
    "an epoch that does not exist",
    { puzzle: { kind: "numbered", epoch: "2026-02-30" } },
    "the epoch must be a date",
  ],
  [
    "a fractional epochNumber",
    { puzzle: { kind: "numbered", epoch: "2026-01-01", epochNumber: 1.5 } },
    "epochNumber",
  ],
  ["points version 0", { points: { v: 0, of: () => 0 } }, "points.v"],
  ["a fractional points version", { points: { v: 1.5, of: () => 0 } }, "points.v"],
];

describe("defineGame", () => {
  test("returns the definition it was given", () => {
    expect(defineGame(base)).toBe(base);
  });

  test("accepts a dated game", () => {
    expect(() => defineGame({ ...base, puzzle: { kind: "dated" } })).not.toThrow();
  });

  test.each(invalid)("rejects %s", (_what, change, message) => {
    expect(() => defineGame({ ...base, ...change })).toThrow(message);
  });

  test("the error names the game", () => {
    expect(() => defineGame({ ...base, url: "ftp://example.com" })).toThrow(
      'Invalid game "example-game"',
    );
  });

  test("a game's meta type flows through to its shares, points and botch rule", () => {
    type Meta = { groupOrder: string[]; mistakes: number };
    const game = defineGame<Meta>({
      ...base,
      parse: () => [
        {
          start: 0,
          end: 10,
          puzzle: { number: 7 },
          raw: "1 mistake",
          solved: true,
          perfect: false,
          meta: { groupOrder: ["🟪"], mistakes: 1 },
        },
      ],
      points: { v: 1, of: (share) => 100 - (share.meta?.mistakes ?? 0) * 20 },
      botch: (share) => !share.solved,
    });
    const [share] = game.parse("anything");

    expectTypeOf(share).toEqualTypeOf<Share<Meta> | undefined>();
    expect(share && game.points.of(share)).toBe(80);
    expect(share && game.botch(share)).toBe(false);
  });

  test("a game with its own meta type can go in a list of games", () => {
    const typed = defineGame<{ mistakes: number }>({ ...base, parse: () => [] });
    const list: GameDef[] = [base, typed];

    expect(list).toHaveLength(2);
  });
});

describe("a game family", () => {
  test("builds a full definition per game from its config", () => {
    const one = scoreOutOf({
      id: "family-one",
      name: "One",
      url: "https://one.example",
      max: 1000,
    });
    const two = scoreOutOf({ id: "family-two", name: "Two", url: "https://two.example", max: 10 });
    const share: Share = {
      start: 0,
      end: 1,
      puzzle: { month: 12, day: 7 },
      raw: "5",
      solved: true,
      perfect: false,
    };

    expect([one.id, two.id]).toEqual(["family-one", "family-two"]);
    expect(one.points.of(share)).toBe(0.5);
    expect(two.points.of(share)).toBe(50);
    expect(two.botch(share)).toBe(false);
  });

  test("a family game is checked like any other", () => {
    expect(() => scoreOutOf({ id: "Bad ID", name: "x", url: "https://x.example", max: 1 })).toThrow(
      "Invalid game",
    );
  });
});
