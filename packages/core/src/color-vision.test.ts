import { describe, expect, test } from "vitest";
import { apart } from "./color-vision";

describe("apart", () => {
  test("is zero for the same color and grows with the difference", () => {
    expect(apart("#0072B2", "#0072B2", "normal")).toBe(0);
    expect(apart("#000000", "#FFFFFF", "normal")).toBeCloseTo(100, 0);
  });

  test("red and green close in with a red-green deficiency", () => {
    const [red, green] = ["#D62728", "#2CA02C"];
    const normal = apart(red, green, "normal");
    expect(normal).toBeGreaterThan(30);
    // Red also looks darker with protanopia, so lightness keeps the two partly apart.
    expect(apart(red, green, "protan")).toBeLessThan(normal * 0.7);
    expect(apart(red, green, "deutan")).toBeLessThan(normal / 4);
  });
});
