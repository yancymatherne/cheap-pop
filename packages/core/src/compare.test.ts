import { expect, test } from "vitest";
import { compareText } from "./compare";

test("compareText orders by code unit, whatever the locale", () => {
  expect(["b", "a", "B", "é", "e"].toSorted(compareText)).toEqual(["B", "a", "b", "e", "é"]);
  expect(compareText("x", "x")).toBe(0);
});
