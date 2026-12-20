import type { Award, Facts, Player } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { dates, day, facts, scores } from "../fixtures/days";
import { fanFavorite } from "./fan-favorite";
import { grudgeMatch } from "./grudge-match";
import { handicapMatch } from "./handicap-match";
import { streetFight } from "./street-fight";
import { tagTeam } from "./tag-team";
import { tripleThreat } from "./triple-threat";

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

test("Street Fight: win a match against every opponent on a day, at least 3", () => {
  const results = [
    ...day("2026-01-01", "ann", 90),
    ...["ben", "cat", "dan"].flatMap((player) => day("2026-01-01", player, 10)),
    // Two opponents only.
    ...day("2026-01-02", "ben", 90),
    ...["ann", "cat"].flatMap((player) => day("2026-01-02", player, 10)),
  ];
  expect(said(streetFight.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: beat 3 opponents",
  ]);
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

test("Grudge Match: win a match against someone the day after they beat you", () => {
  const results = [
    ...day("2026-01-01", "ann", 10).concat(day("2026-01-01", "ben", 90)),
    ...day("2026-01-02", "ann", 90).concat(day("2026-01-02", "ben", 10)),
    // Two days later is not the day after.
    ...day("2026-01-03", "cat", 90).concat(day("2026-01-03", "ann", 10)),
    ...day("2026-01-05", "ann", 90).concat(day("2026-01-05", "cat", 10)),
  ];
  expect(said(grudgeMatch.evaluate(withNames(results, ["ben"])))).toEqual([
    "ann on 2026-01-02: beat BEN back",
  ]);
});

test("Fan Favorite: matches won against 3 different players in a month", () => {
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
  expect(said(fanFavorite.evaluate(facts(results)))).toEqual([
    "ann on 2026-02-02: beat 3 players in a month",
  ]);
});

test("Triple Threat: the best score in 5 different games on one day", () => {
  const results = [
    ...scores("2026-01-01", "ann", [90, 90, 90, 90, 90]),
    ...scores("2026-01-01", "ben", [10, 10, 10, 10, 10]),
    // Four games only.
    ...scores("2026-01-02", "ann", [90, 90, 90, 90]),
    ...scores("2026-01-02", "ben", [10, 10, 10, 10]),
  ];
  expect(said(tripleThreat.evaluate(facts(results)))).toEqual([
    "ann on 2026-01-01: the best in 5 games",
  ]);
});
