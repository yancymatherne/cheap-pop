import { expect, test } from "vitest";
import { day, facts } from "../fixtures/days";
import { catering } from "./catering";

test("Catering: 7 days in a row without a result after you started, earned on the seventh", () => {
  const results = [
    // Away January 2 to 8, back on the 9th.
    ...day("2026-01-01", "ann", 50),
    ...day("2026-01-09", "ann", 50),
    // Six days away is not enough.
    ...day("2026-01-01", "ben", 50),
    ...day("2026-01-08", "ben", 50),
    // Not back yet, but seven days have passed.
    ...day("2026-01-01", "cat", 50),
  ];
  const said = (until: string) =>
    catering
      .evaluate(facts(results.filter((result) => result.date <= until)))
      .map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`);
  expect(said("2026-01-09")).toEqual([
    "ann on 2026-01-08: 7 days without a result",
    "cat on 2026-01-08: 7 days without a result",
  ]);
  // On the 7th nobody has been away seven days yet.
  expect(said("2026-01-07")).toEqual([]);
});
