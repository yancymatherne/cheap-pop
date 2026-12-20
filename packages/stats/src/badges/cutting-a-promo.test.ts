import type { ChatDay } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { day, facts } from "../fixtures/days";
import { cuttingAPromo } from "./cutting-a-promo";

const chat = (date: string, player: string, messages: number): ChatDay => ({
  date,
  player,
  messages,
  media: 0,
});

/** A week of chat from Monday `monday`: `messages` for each player, on the Monday. */
const week = (monday: string, messages: Record<string, number>) =>
  Object.entries(messages).map(([player, n]) => chat(monday, player, n));

test("Cutting a Promo: weeks with the most messages, at 1 and 5, each on its Sunday", () => {
  const chatDays = [
    // Five weeks from January 5: Ann leads four, one is a tie, then Ann leads a fifth.
    ...week("2026-01-05", { ann: 5, ben: 4 }),
    ...week("2026-01-12", { ann: 3 }),
    ...week("2026-01-19", { ann: 2, ben: 2 }),
    ...week("2026-01-26", { ann: 6, ben: 1 }),
    ...week("2026-02-02", { ann: 4 }),
    ...week("2026-02-09", { ann: 9, ben: 3 }),
    // The week from February 16 has not ended.
    ...week("2026-02-16", { ben: 9 }),
  ];
  const known = (until: string) => ({
    ...facts(day(until, "ann", 50)),
    chatDays: chatDays.filter((one) => one.date <= until),
  });
  const said = (until: string) =>
    cuttingAPromo
      .evaluate(known(until))
      .map((a) => `${a.player} tier ${a.tier} on ${a.earnedOn}: ${a.detail}`);
  expect(said("2026-02-17")).toEqual([
    "ann tier 1 on 2026-01-11: most messages in 1 week",
    "ann tier 2 on 2026-02-15: most messages in 5 weeks",
  ]);
  // On the Sunday itself the week is not over yet.
  expect(said("2026-01-11")).toEqual([]);
});
