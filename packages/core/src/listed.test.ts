import { describe, expect, it } from "vitest";
import { listed } from "./listed";

describe("listed", () => {
  it("joins the last value with and, the rest with commas", () => {
    expect(listed([7, 30, 100, 200])).toBe("7, 30, 100 and 200");
    expect(listed(["1", "5"])).toBe("1 and 5");
    expect(listed([3])).toBe("3");
    expect(listed([])).toBe("");
  });
});
