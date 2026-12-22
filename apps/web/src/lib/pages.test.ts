import { globSync } from "node:fs";
import type { Player } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { PAGES, gameHref, playerHref, rivalryHref } from "./pages";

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

// `/overall` only sends old links to Home, so it isn't a page of its own.
const REDIRECTS = new Set(["/overall"]);

test("every page in the app is in the list, and the list has no others", () => {
  const routes = globSync("**/page.tsx", { cwd: new URL("../app", import.meta.url) })
    .map((file) => `/${file.replace(/\/?page\.tsx$/, "")}`)
    .filter((route) => !REDIRECTS.has(route));
  expect(routes.toSorted()).toEqual(
    Object.values(PAGES)
      .map((page) => page.href)
      .toSorted(),
  );
});
