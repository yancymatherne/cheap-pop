import type { Award } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { dates, day, facts } from "../fixtures/days";
import { comebackTour } from "./comeback-tour";
import { enhancementTalent } from "./enhancement-talent";
import { jobber } from "./jobber";
import { ladderMatch } from "./ladder-match";
import { lastOneStanding } from "./last-one-standing";
import { squashMatch } from "./squash-match";
import { surpriseReturn } from "./surprise-return";

/** Awards as "player on date: detail". */
const said = (awards: Award[]) =>
  awards.map((a) => `${a.player} on ${a.earnedOn}${a.detail ? `: ${a.detail}` : ""}`);

test("Last One Standing: the day's best when everyone so far posted, at least 5 players", () => {
  const four = ["ann", "ben", "cat", "dan"];
  const results = [
    // Everyone so far, but only four.
    ...day("2026-01-01", "ann", 90),
    ...["ben", "cat", "dan"].flatMap((player) => day("2026-01-01", player, 10)),
    // Eve joins and everyone posts.
    ...four.flatMap((player) => day("2026-01-02", player, 10)),
    ...day("2026-01-02", "eve", 90),
    // Cat is missing, so not everyone.
    ...["ann", "ben", "dan"].flatMap((player) => day("2026-01-03", player, 10)),
    ...day("2026-01-03", "eve", 90),
  ];
  expect(said(lastOneStanding.evaluate(facts(results)))).toEqual(["eve on 2026-01-02: best of 5"]);
});

test("Squash Match: the day's best losing no shared puzzle, against at least 2 opponents", () => {
  const results = [
    ...day("2026-01-01", "ann", 90),
    ...day("2026-01-01", "ben", 50),
    ...day("2026-01-01", "cat", 10),
    // One opponent only.
    ...day("2026-01-02", "ann", 90),
    ...day("2026-01-02", "ben", 50),
    // Ann and Ben level at the top: no day's best.
    ...day("2026-01-03", "ann", 90),
    ...day("2026-01-03", "ben", 90),
    ...day("2026-01-03", "cat", 10),
  ];
  expect(said(squashMatch.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: 6 puzzles won, none lost",
  ]);
});

test("Enhancement Talent: last on every puzzle shared with others, at least 3", () => {
  const results = [
    ...day("2026-01-01", "ann", 90),
    ...day("2026-01-01", "ben", 50),
    ...day("2026-01-01", "cat", 10),
    // Level with Ben is not last.
    ...day("2026-01-02", "ann", 90),
    ...day("2026-01-02", "ben", 50),
    ...day("2026-01-02", "cat", 50),
    // Last, but on only 2 shared puzzles.
    ...day("2026-01-03", "ann", 90),
    ...day("2026-01-03", "cat", 10, ["a", "b"]),
  ];
  expect(said(enhancementTalent.evaluate(facts(results)))).toEqual([
    "cat on 2026-01-01: last on 3 puzzles",
  ]);
});

test("Jobber: more lost than won on 7 days in a row that you played; days off are skipped", () => {
  // Eight days with the fourth off: the seventh day played is the eighth date.
  const played = dates("2026-01-01", 8).filter((_, i) => i !== 3);
  const results = played.flatMap((date) => day(date, "ann", 10).concat(day(date, "ben", 90)));
  expect(said(jobber.evaluate(facts(results)))).toEqual(["ann on 2026-01-08: 7 days in a row"]);
  expect(jobber.evaluate(facts(results.filter((r) => r.date < "2026-01-08")))).toEqual([]);
});

test("Ladder Match: last one day, the day's best the next", () => {
  const results = [
    ...day("2026-01-01", "ann", 10),
    ...day("2026-01-01", "ben", 50),
    ...day("2026-01-01", "cat", 90),
    ...day("2026-01-02", "ann", 90),
    ...day("2026-01-02", "ben", 50),
    ...day("2026-01-02", "cat", 10),
    // Cat is last on the second, but her best day comes two days later.
    ...day("2026-01-04", "cat", 90),
    ...day("2026-01-04", "ann", 10),
  ];
  expect(said(ladderMatch.evaluate(facts(results)))).toEqual(["ann on 2026-01-02: last to first"]);
});

test("Surprise Return: the first result after 30 days or more without one", () => {
  const results = [
    ...day("2026-01-01", "ann", 50),
    ...day("2026-02-01", "ann", 50),
    // 29 days away is not enough.
    ...day("2026-01-01", "ben", 50),
    ...day("2026-01-31", "ben", 50),
  ];
  expect(said(surpriseReturn.evaluate(facts(results)))).toEqual([
    "ann on 2026-02-01: back after 30 days",
  ]);
});

/** A player's first 7 days back from 2026-02-01: 3 results on `full` days, 2 on `light`. */
const back = (player: string, full: number[], light: number[]) =>
  dates("2026-02-01", 7).flatMap((date, i) =>
    full.includes(i)
      ? day(date, player, 50)
      : light.includes(i)
        ? day(date, player, 50, ["a", "b"])
        : [],
  );

test("Comeback Tour: 3 results a day on 5 of the first 7 days back", () => {
  const results = [
    ...day("2026-01-01", "ann", 50),
    ...back("ann", [0, 1, 2, 4, 5], []),
    // Ben has four full days and one with only two results.
    ...day("2026-01-01", "ben", 50),
    ...back("ben", [0, 1, 2, 4], [5]),
  ];
  expect(said(comebackTour.evaluate(facts(results)))).toEqual([
    "ann on 2026-02-06: 5 of 7 days back",
  ]);
});
