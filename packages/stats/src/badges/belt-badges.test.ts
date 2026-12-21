import { expect, test } from "vitest";
import { dates, day, facts } from "../fixtures/days";
import { mainEventer } from "./main-eventer";
import { midCarder } from "./mid-carder";
import { undisputed } from "./undisputed";

test("Main Eventer: tiers at the 1st, 3rd, 6th and 10th reign, on the day each starts", () => {
  // Ann and Ben trade the belt every day for six days: Ann starts reigns 1, 2 and 3.
  const results = dates("2026-01-01", 6).flatMap((date, i) =>
    day(date, "ann", i % 2 === 0 ? 90 : 10).concat(day(date, "ben", i % 2 === 0 ? 10 : 90)),
  );
  expect(
    mainEventer
      .evaluate(facts(results))
      .map((a) => `${a.player} tier ${a.tier} on ${a.earnedOn}: ${a.detail}`),
  ).toEqual([
    "ann tier 1 on 2026-01-01: 1 reign",
    "ben tier 1 on 2026-01-02: 1 reign",
    "ann tier 2 on 2026-01-05: 3 reigns",
    "ben tier 2 on 2026-01-06: 3 reigns",
  ]);
});

test("Undisputed: a reign that lasts 90 days, earned on the 90th", () => {
  const held = dates("2026-01-01", 90).flatMap((date) =>
    day(date, "ann", 90).concat(day(date, "ben", 10)),
  );
  expect(undisputed.evaluate(facts(held)).map((a) => `${a.player} ${a.earnedOn}`)).toEqual([
    "ann 2026-03-31",
  ]);
  expect(undisputed.evaluate(facts(held.filter((r) => r.date < "2026-03-31")))).toEqual([]);
});

test("Mid-Carder: tiers at 3, 30, 100 and 200 days as number one contender", () => {
  // Ann holds the belt and Ben is the contender every full day: 30 full days, then one more.
  const results = dates("2026-01-01", 31).flatMap((date) =>
    day(date, "ann", 90).concat(day(date, "ben", 50), day(date, "cat", 10)),
  );
  expect(
    midCarder.evaluate(facts(results)).map((a) => `${a.player} tier ${a.tier} on ${a.earnedOn}`),
  ).toEqual(["ben tier 1 on 2026-01-03", "ben tier 2 on 2026-01-30"]);
});
