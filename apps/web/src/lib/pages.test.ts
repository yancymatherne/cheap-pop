import { globSync } from "node:fs";
import type { Player } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { PAGES, gameHref, playerHref, feudHref } from "./pages";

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

test("feudHref links a pair, all time unless a period is given", () => {
  expect(feudHref(dave, otter)).toBe("/feud?a=dave&b=sleepy-otter");
  expect(feudHref(dave, otter, { period: "all" })).toBe("/feud?a=dave&b=sleepy-otter");
  expect(feudHref(dave, otter, { period: "week" })).toBe("/feud?a=dave&b=sleepy-otter&period=week");
  expect(feudHref(dave, otter, { period: "month", at: "2026-11" })).toBe(
    "/feud?a=dave&b=sleepy-otter&period=month&at=2026-11",
  );
});

test("feudHref adds a chosen day after the period", () => {
  expect(feudHref(dave, otter, { period: "all", day: "2026-12-20" })).toBe(
    "/feud?a=dave&b=sleepy-otter&day=2026-12-20",
  );
  expect(feudHref(dave, otter, { period: "week", at: "2026-11-30", day: "2026-12-02" })).toBe(
    "/feud?a=dave&b=sleepy-otter&period=week&at=2026-11-30&day=2026-12-02",
  );
});

test("every page in the app is in the list, and the list has no others", () => {
  const routes = globSync("**/page.tsx", { cwd: new URL("../app", import.meta.url) }).map(
    (file) => `/${file.replace(/\/?page\.tsx$/, "")}`,
  );
  expect(routes.toSorted()).toEqual(
    Object.values(PAGES)
      .map((page) => page.href)
      .toSorted(),
  );
});
