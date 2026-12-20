import { expect, test } from "vitest";
import { dates, day, facts } from "../fixtures/days";
import { creamOfTheCrop } from "./cream-of-the-crop";

test("Cream of the Crop: first on a week's rating board, at 1 and 5 weeks, each on its Sunday", () => {
  // Six weeks from Monday January 5: Ann tops five of them; the third is a tie.
  const results = dates("2026-01-05", 42).flatMap((date, i) => {
    const week = Math.floor(i / 7);
    return day(date, "ann", week === 2 ? 50 : 90).concat(day(date, "ben", 50));
  });
  // The data runs into the next week, so the sixth is over.
  const next = day("2026-02-16", "ben", 50);
  const said = (until: string) =>
    creamOfTheCrop
      .evaluate(facts([...results, ...next].filter((result) => result.date <= until)))
      .map((a) => `${a.player} tier ${a.tier} on ${a.earnedOn}: ${a.detail}`);
  expect(said("2026-02-16")).toEqual([
    "ann tier 1 on 2026-01-11: first on the board 1 week",
    "ann tier 2 on 2026-02-15: first on the board 5 weeks",
  ]);
  // On a Sunday its week is not over yet.
  expect(said("2026-01-11")).toEqual([]);
});
