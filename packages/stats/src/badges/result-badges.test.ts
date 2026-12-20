import type { Award } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { facts, result, scores } from "../fixtures/days";
import { offTheTopRope } from "./off-the-top-rope";
import { ohYeah } from "./oh-yeah";
import { shootingStarPress } from "./shooting-star-press";
import { tapOut } from "./tap-out";
import { tenCount } from "./ten-count";

/** Awards as "player on date: detail". */
const said = (awards: Award[]) => awards.map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`);

const perfect = { perfect: true };

test("Oh Yeah!: perfect in every game played on a day, at least 3", () => {
  const results = [
    ...["a", "b", "c"].map((game) => result("2026-01-01", "ann", game, 100, perfect)),
    // One of four is not perfect.
    ...["a", "b", "c"].map((game) => result("2026-01-02", "ann", game, 100, perfect)),
    result("2026-01-02", "ann", "d", 60),
    // Only two games.
    ...["a", "b"].map((game) => result("2026-01-03", "ben", game, 100, perfect)),
  ];
  expect(said(ohYeah.evaluate(facts(results)))).toEqual(["ann on 2026-01-01: perfect in 3 games"]);
});

test("Ten Count: 10 results in one day", () => {
  const results = [
    ...scores(
      "2026-01-01",
      "ann",
      Array.from({ length: 10 }, () => 50),
    ),
    ...scores(
      "2026-01-01",
      "ben",
      Array.from({ length: 9 }, () => 50),
    ),
  ];
  expect(said(tenCount.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: 10 results in a day",
  ]);
});

test("Shooting Star Press: the only perfect on a puzzle at least 3 players did", () => {
  const results = [
    result("2026-01-01", "ann", "a", 100, perfect),
    result("2026-01-01", "ben", "a", 60),
    result("2026-01-01", "cat", "a", 50),
    // Two perfects.
    result("2026-01-01", "ann", "b", 100, perfect),
    result("2026-01-01", "ben", "b", 100, perfect),
    result("2026-01-01", "cat", "b", 50),
    // Only two players.
    result("2026-01-02", "ben", "a", 100, perfect),
    result("2026-01-02", "cat", "a", 50),
  ];
  expect(said(shootingStarPress.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: the only perfect a",
  ]);
});

test("Off the Top Rope: perfect on the week's hardest puzzle, on its Sunday once it is over", () => {
  const results = [
    // The week of Monday January 5: puzzle a averages 50, b 80.
    result("2026-01-05", "ann", "a", 100, perfect),
    result("2026-01-05", "ben", "a", 0),
    result("2026-01-06", "ann", "b", 70),
    result("2026-01-06", "ben", "b", 90),
    // The next Monday.
    result("2026-01-12", "cat", "c", 50),
  ];
  expect(said(offTheTopRope.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-11: perfect on the week's hardest: a",
  ]);
  expect(offTheTopRope.evaluate(facts(results.slice(0, 4)))).toEqual([]);
});

test("Tap Out: your first failed puzzle", () => {
  const results = [
    result("2026-01-01", "ann", "a", 50),
    result("2026-01-02", "ann", "a", 0, { solved: false }),
    result("2026-01-03", "ann", "b", 0, { solved: false }),
  ];
  expect(said(tapOut.evaluate(facts(results)))).toEqual(["ann on 2026-01-02: failed a"]);
});
