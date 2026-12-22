import type { Player } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { gameHref, playerHref, rivalryHref } from "./pages";

const player = (id: string, slugs: string[]): Player => ({
  id,
  name: id,
  slugs,
  initials: "X",
  color: "#0072b2",
});
const dave = player("p_dave001", ["dave", "big-dave"]);
const otter = player("p_otter01", ["sleepy-otter"]);

test("gameHref links by the game's ID", () => {
  expect(gameHref("the-loop")).toBe("/game?id=the-loop");
});

test("playerHref links by the current slug", () => {
  expect(playerHref(dave)).toBe("/player?p=dave");
});

test("rivalryHref links a pair, all time unless a period is given", () => {
  expect(rivalryHref(dave, otter)).toBe("/rivalry?a=dave&b=sleepy-otter");
  expect(rivalryHref(dave, otter, { period: "all" })).toBe("/rivalry?a=dave&b=sleepy-otter");
  expect(rivalryHref(dave, otter, { period: "week" })).toBe(
    "/rivalry?a=dave&b=sleepy-otter&period=week",
  );
  expect(rivalryHref(dave, otter, { period: "month", at: "2026-11" })).toBe(
    "/rivalry?a=dave&b=sleepy-otter&period=month&at=2026-11",
  );
});
