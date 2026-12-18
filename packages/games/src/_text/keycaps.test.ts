import { describe, expect, test } from "vitest";
import { keycapNumber } from "./keycaps";

const cap = (digits: string) => digits.replace(/\d/g, (digit) => `${digit}\uFE0F\u20E3`);

describe("keycapNumber", () => {
  test.each([
    [cap("0"), 0],
    [cap("7"), 7],
    [cap("12"), 12],
    [cap("100"), 100],
    [` ${cap("4")} `, 4],
    ["1⃣2⃣", 12],
    ["🔟", 10],
  ])("%s is %i", (text, expected) => {
    expect(keycapNumber(text)).toBe(expected);
  });

  test.each(["", "12", "abc", `${cap("1")} ${cap("2")}`, `${cap("1")}x`])(
    "%j is not a keycap number",
    (text) => {
      expect(keycapNumber(text)).toBeNull();
    },
  );
});
