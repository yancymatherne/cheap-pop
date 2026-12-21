import type { Award, Facts, Player } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { dates, day, facts, result, scores } from "../fixtures/days";
import { handicapMatch } from "./handicap-match";
import { tagTeam } from "./tag-team";
import { gauntlet } from "./gauntlet";
import { openChallenge } from "./open-challenge";
import { smallPackage } from "./small-package";

/** Awards as "player on date: detail". */
const said = (awards: Award[]) => awards.map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`);

const named = (id: string): Player => ({
  id,
  name: id.toUpperCase(),
  slugs: [id],
  initials: "X",
  color: "#336699",
});

/** Facts that know the players' names, for details that name an opponent. */
const withNames = (results: Parameters<typeof facts>[0], ids: string[]): Facts => ({
  ...facts(results),
  context: { players: ids.map(named), games: [] },
});

test("Tag Team: the same two first and second 5 times; both earn it", () => {
  const results = dates("2026-01-01", 5).flatMap((date) =>
    day(date, "ann", 90).concat(day(date, "ben", 50), day(date, "cat", 10)),
  );
  expect(said(tagTeam.evaluate(withNames(results, ["ann", "ben"])))).toEqual([
    "ann on 2026-01-05: with BEN",
    "ben on 2026-01-05: with ANN",
  ]);
  expect(tagTeam.evaluate(facts(results.filter((r) => r.date < "2026-01-05")))).toEqual([]);
});

test("Handicap Match: the day's best on fewer puzzles than everyone else with a match", () => {
  const results = [
    ...scores("2026-01-01", "ann", [90, 90, 90]),
    ...scores("2026-01-01", "ben", [10, 10, 10, 10]),
    ...scores("2026-01-01", "cat", [20, 20, 20, 20]),
    // Best, but on as many puzzles as Ben.
    ...scores("2026-01-02", "ann", [90, 90, 90]),
    ...scores("2026-01-02", "ben", [10, 10, 10]),
  ];
  expect(said(handicapMatch.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: best on 3 puzzles",
  ]);
});

test("Open Challenge: matches won against 3 different players in a month", () => {
  const results = [
    ...["ben", "cat"].flatMap((player, i) =>
      day(`2026-01-0${i + 1}`, "ann", 90).concat(day(`2026-01-0${i + 1}`, player, 10)),
    ),
    // Dan in February starts a new month's count.
    ...day("2026-02-01", "ann", 90).concat(day("2026-02-01", "dan", 10)),
    ...day("2026-02-02", "ann", 90).concat(
      day("2026-02-02", "ben", 10),
      day("2026-02-02", "cat", 10),
    ),
  ];
  expect(said(openChallenge.evaluate(facts(results)))).toEqual([
    "ann on 2026-02-02: beat 3 players in a month",
  ]);
});

/** Ann beats `player` on `date`. */
const beats = (date: string, player: string) => day(date, "ann", 90).concat(day(date, player, 10));

test("Gauntlet: on days in a row, beat a new player each day, never losing to one already beaten", () => {
  const results = [
    ...beats("2026-01-01", "ben"),
    ...beats("2026-01-02", "cat"),
    ...beats("2026-01-03", "dan"),
    ...beats("2026-01-04", "eve"),
  ];
  expect(said(gauntlet.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-04: beat 4 players in 4 days",
  ]);
  // Losing to Ben on the third day ends the run.
  const lost = results
    .filter((r) => r.date !== "2026-01-03")
    .concat(beats("2026-01-03", "dan"), day("2026-01-03", "ben", 95));
  expect(gauntlet.evaluate(facts(lost))).toEqual([]);
  // So does a day off.
  const gap = [
    ...beats("2026-01-01", "ben"),
    ...beats("2026-01-02", "cat"),
    ...beats("2026-01-04", "dan"),
    ...beats("2026-01-05", "eve"),
  ];
  expect(gauntlet.evaluate(facts(gap))).toEqual([]);
});

test("Small Package: win a match against the day's best", () => {
  // Ann beats Cat, Dan and Eve on games d to f, so she is the day's best; Ben plays her only, on
  // games a to c, and wins 2–1.
  const results = [
    ...["a", "b", "c"].map((game, i) => result("2026-01-01", "ann", game, [90, 90, 10][i]!)),
    ...["a", "b", "c"].map((game, i) => result("2026-01-01", "ben", game, [95, 10, 50][i]!)),
    ...["d", "e", "f"].map((game) => result("2026-01-01", "ann", game, 90)),
    ...["cat", "dan", "eve"].flatMap((player) =>
      ["d", "e", "f"].map((game) => result("2026-01-01", player, game, 10)),
    ),
  ];
  expect(said(smallPackage.evaluate(withNames(results, ["ann"])))).toEqual([
    "ben on 2026-01-01: beat ANN, the day's best",
  ]);
});
