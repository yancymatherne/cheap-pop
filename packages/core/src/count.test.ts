import { describe, expect, test } from "vitest";
import { count } from "./count";

describe("count", () => {
  test("adds an s unless the count is one", () => {
    expect(count(0, "result")).toBe("0 results");
    expect(count(1, "result")).toBe("1 result");
    expect(count(2, "retired game")).toBe("2 retired games");
  });

  test("groups thousands", () => {
    expect(count(1204, "result")).toBe("1,204 results");
  });

  test("reads decimals as shown", () => {
    expect(count(17.84, "result", 1)).toBe("17.8 results");
    expect(count(1.04, "result", 1)).toBe("1 result");
    expect(count(1.5, "result", 1)).toBe("1.5 results");
  });
});
