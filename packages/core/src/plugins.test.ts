import { describe, expect, test } from "vitest";
import {
  defineBadge,
  defineMetric,
  defineRecord,
  defineStory,
  isValidId,
  type Facts,
} from "./index";

const facts: Facts = { results: [], chatDays: [], context: { players: [], games: [] } };

describe("isValidId", () => {
  test.each(["wordle", "nyt-mini", "solve-rate", "top10", "a"])("accepts %s", (id) => {
    expect(isValidId(id)).toBe(true);
  });

  test.each(["", "Wordle", "nyt_mini", "nyt mini", "-wordle", "wordle-", "nyt--mini", "café"])(
    "rejects %j",
    (id) => {
      expect(isValidId(id)).toBe(false);
    },
  );
});

describe("define helpers", () => {
  test("defineMetric returns the same definition", () => {
    const def = defineMetric({
      id: "games-played",
      label: "Games played",
      better: "higher",
      compute: (f) => f.results.length,
    });

    expect(def.id).toBe("games-played");
    expect(def.compute(facts, {})).toBe(0);
  });

  test("defineBadge returns the same definition", () => {
    const def = defineBadge({
      id: "kick-out",
      name: "Kick Out",
      icon: "😅",
      rule: "A test badge.",
      kind: "once",
      evaluate: () => [{ player: "p_abc123", earnedOn: "2026-12-07" }],
    });

    expect(def.evaluate(facts)).toEqual([{ player: "p_abc123", earnedOn: "2026-12-07" }]);
  });

  test("defineRecord returns the same definition", () => {
    const def = defineRecord({
      id: "best-score",
      label: "Best score",
      better: "higher",
      candidates: () => [],
    });

    expect(def.candidates(facts)).toEqual([]);
  });

  test("defineStory returns the same definition", () => {
    const def = defineStory({ id: "night-owl", audience: "player", build: () => null });

    expect(def.build(facts, 2026)).toBeNull();
  });

  test("the returned object is the one passed in", () => {
    const input = { id: "x", label: "X", better: "lower" as const, compute: () => null };

    expect(defineMetric(input)).toBe(input);
  });

  test.each([
    [
      "metric",
      () => defineMetric({ id: "Games Played", label: "", better: "higher", compute: () => null }),
    ],
    [
      "badge",
      () =>
        defineBadge({
          id: "false_finish",
          name: "",
          icon: "",
          rule: "A test badge.",
          kind: "once",
          evaluate: () => [],
        }),
    ],
    ["record", () => defineRecord({ id: "", label: "", better: "higher", candidates: () => [] })],
    ["story", () => defineStory({ id: "night owl", audience: "group", build: () => null })],
  ])("a %s with a bad id throws, naming the kind and the id", (kind, define) => {
    expect(define).toThrow(`Invalid ${kind} id`);
  });
});
