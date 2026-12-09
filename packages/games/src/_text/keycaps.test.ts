import { describe, expect, test } from "vitest";
import { decodeKeycaps, keycapNumber } from "./keycaps";
import { normalizeText } from "./normalize";

const cap = (digits: string) => digits.replace(/\d/g, (digit) => `${digit}\uFE0F\u20E3`);

describe("decodeKeycaps", () => {
  test("single digits", () => {
    expect(decodeKeycaps(`I solved it in ${cap("3")} Reveals & ${cap("0")} Hints!`)).toBe(
      "I solved it in 3 Reveals & 0 Hints!",
    );
  });

  test("consecutive keycaps make one multi-digit number", () => {
    expect(decodeKeycaps(`in ${cap("12")} Reveals & ${cap("105")} Hints`)).toBe(
      "in 12 Reveals & 105 Hints",
    );
  });

  test("works without the variation selector, as after normalizing", () => {
    expect(decodeKeycaps("1⃣2⃣")).toBe("12");
    expect(decodeKeycaps(normalizeText(`in ${cap("12")} Reveals`))).toBe("in 12 Reveals");
  });

  test("the ten emoji", () => {
    expect(decodeKeycaps("🔟")).toBe("10");
    expect(decodeKeycaps(`${cap("1")}🔟`)).toBe("110");
  });

  test("leaves plain digits and other text alone", () => {
    expect(decodeKeycaps("Final score: 852 #️⃣")).toBe("Final score: 852 #️⃣");
  });
});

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
