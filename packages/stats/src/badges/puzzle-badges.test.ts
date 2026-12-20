import type { Award } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { day, facts, result } from "../fixtures/days";
import { botch } from "./botch";
import { fallsCountAnywhere } from "./falls-count-anywhere";
import { ironMan } from "./iron-man";
import { kickOut } from "./kick-out";
import { runIn } from "./run-in";

/** Awards as "player on date: detail". */
const said = (awards: Award[]) => awards.map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`);

test("Kick Out: a solve on the game's last try", () => {
  const results = [
    result("2026-01-01", "ann", "connections", 57, { attempts: 7 }),
    // The same rows, but failed.
    result("2026-01-01", "ben", "connections", 33, { attempts: 7, solved: false }),
    result("2026-01-02", "cat", "the-loop", 20, { attempts: 5 }),
    // A game with no last try.
    result("2026-01-02", "dan", "geosports", 50, { attempts: 6 }),
  ];
  expect(said(kickOut.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: Connections on the last try",
    "cat on 2026-01-02: The Loop on the last try",
  ]);
});

test("Botch: the only botch on a puzzle at least 2 others played", () => {
  const results = [
    result("2026-01-01", "ann", "a", 20),
    result("2026-01-01", "ben", "a", 80),
    result("2026-01-01", "cat", "a", 70),
    // Two botches.
    result("2026-01-02", "ann", "a", 20),
    result("2026-01-02", "ben", "a", 30),
    result("2026-01-02", "cat", "a", 70),
    // Only one other.
    result("2026-01-03", "ann", "a", 50, { solved: false }),
    result("2026-01-03", "ben", "a", 80),
  ];
  expect(said(botch.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: botched a puzzle others didn't",
  ]);
});

test("Iron Man: every game posted in the last 30 days, all on one day, at least 5", () => {
  const five = ["a", "b", "c", "d", "e"];
  const results = [
    // Only four games so far.
    ...day("2025-12-01", "ann", 50, ["a", "b", "c", "d"]),
    ...day("2026-01-01", "ann", 50, five),
    ...day("2026-01-01", "ben", 50, ["a", "b", "c", "d"]),
    // Ben brings a sixth game: Ann's five are no longer all of them.
    ...day("2026-01-02", "ben", 50, [...five, "f"]),
    ...day("2026-01-02", "ann", 50, five),
    // A month on, the sixth game has dropped out.
    ...day("2026-02-02", "cat", 50, five),
  ];
  expect(said(ironMan.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: all 5 games",
    "ben on 2026-01-02: all 6 games",
    "cat on 2026-02-02: all 5 games",
  ]);
});

/** A game played from the first day, a new one after the warm-up, and firsts in both. */
const newGame = [
  result("2026-01-01", "ann", "a", 50),
  result("2026-01-01", "ben", "a", 40),
  // In the warm-up: Dan's first a, and a game that only seems new.
  result("2026-01-03", "dan", "a", 90),
  result("2026-01-03", "ann", "a", 50),
  result("2026-01-03", "ann", "c", 90),
  result("2026-01-03", "ben", "c", 10),
  // Game b arrives after the warm-up.
  result("2026-01-10", "ann", "b", 50),
  result("2026-01-10", "ben", "b", 40),
  result("2026-01-11", "cat", "b", 90),
  result("2026-01-11", "ann", "b", 50),
  // Ben's best, but not his first b.
  result("2026-01-12", "ben", "b", 90),
  result("2026-01-12", "ann", "b", 50),
];

test("Run-In: the best score with your first result in a game others already played", () => {
  expect(said(runIn.evaluate(facts(newGame)))).toEqual(["cat on 2026-01-11: first b"]);
});

test("Falls Count Anywhere: the best score on a game's first day, after the warm-up", () => {
  expect(said(fallsCountAnywhere.evaluate(facts(newGame)))).toEqual([
    "ann on 2026-01-10: new game: b",
  ]);
});
