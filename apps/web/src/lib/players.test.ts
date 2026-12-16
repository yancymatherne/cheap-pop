import type { Player } from "@cheap-pop/core";
import { describe, expect, test } from "vitest";
import { findPlayer, playerHref } from "./players";

const player = (id: string, slugs: string[], mergedInto?: string): Player => ({
  id,
  name: id,
  slugs,
  initials: "X",
  color: "#0072b2",
  ...(mergedInto && { mergedInto }),
});
const dave = player("p_dave001", ["dave", "big-dave"]);
const players = [dave, player("p_otter01", ["sleepy-otter"], "p_dave001")];

describe("findPlayer", () => {
  test("finds a player by their current or a past slug", () => {
    expect(findPlayer(players, "dave")).toBe(dave);
    expect(findPlayer(players, "big-dave")).toBe(dave);
  });

  test("follows a merge to the survivor", () => {
    expect(findPlayer(players, "sleepy-otter")).toBe(dave);
  });

  test("finds no one for an unknown slug", () => {
    expect(findPlayer(players, "nobody")).toBeUndefined();
  });
});

test("playerHref links by the current slug", () => {
  expect(playerHref(dave)).toBe("/player?p=dave");
});
