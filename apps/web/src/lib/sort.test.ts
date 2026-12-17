import { describe, expect, test } from "vitest";
import { nextSort } from "./sort";

describe("nextSort", () => {
  test("a new column starts best first", () => {
    expect(nextSort({ column: "played", direction: "worst" }, "average")).toEqual({
      column: "average",
      direction: "best",
    });
  });

  test("the same column again turns the order around, and back", () => {
    const once = nextSort({ column: "played", direction: "best" }, "played");
    expect(once).toEqual({ column: "played", direction: "worst" });
    expect(nextSort(once, "played")).toEqual({ column: "played", direction: "best" });
  });
});
