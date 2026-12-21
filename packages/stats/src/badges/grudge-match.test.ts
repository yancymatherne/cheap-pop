import { expect, test } from "vitest";
import { day, facts } from "../fixtures/days";
import { grudgeMatch } from "./grudge-match";

test("Grudge Match: a match won against whoever beat you in the most matches last month, at least 3", () => {
  const results = [
    // In January Ben beats Ann three times and Cat twice; Ann beats Dan once.
    ...["2026-01-05", "2026-01-06", "2026-01-07"].flatMap((date) =>
      day(date, "ann", 10).concat(day(date, "ben", 90)),
    ),
    ...["2026-01-08", "2026-01-09"].flatMap((date) =>
      day(date, "ann", 10).concat(day(date, "cat", 90)),
    ),
    ...day("2026-01-10", "dan", 10).concat(day("2026-01-10", "ann", 90)),
    // Dan's only loss makes no rival.
    ...day("2026-02-03", "dan", 90).concat(day("2026-02-03", "ann", 10)),
    // Beating Cat is not it; beating Ben is.
    ...day("2026-02-01", "ann", 90).concat(day("2026-02-01", "cat", 10)),
    ...day("2026-02-02", "ann", 90).concat(day("2026-02-02", "ben", 10)),
  ];
  const ben = { id: "ben", name: "Ben", slugs: ["ben"], initials: "B", color: "#336699" };
  const known = { ...facts(results), context: { players: [ben], games: [] } };
  expect(
    grudgeMatch.evaluate(known).map((a) => `${a.player} on ${a.earnedOn}: ${a.detail}`),
  ).toEqual(["ann on 2026-02-02: beat Ben"]);
});
