import { describe, expect, test } from "vitest";
import { atMostOneDecimal, oneDecimal, orDash, percent, roman, whole, withHalf } from "./format";

describe("number formatters", () => {
  test("whole rounds and separates thousands", () => {
    expect(whole(1276.4)).toBe("1,276");
  });

  test("oneDecimal always shows one decimal", () => {
    expect(oneDecimal(70)).toBe("70.0");
    expect(oneDecimal(68.84)).toBe("68.8");
  });

  test("atMostOneDecimal drops a zero decimal", () => {
    expect(atMostOneDecimal(18)).toBe("18");
    expect(atMostOneDecimal(2.5)).toBe("2.5");
  });

  test("withHalf writes a half as ½", () => {
    expect(withHalf(37.5)).toBe("37½");
    expect(withHalf(0.5)).toBe("½");
    expect(withHalf(12)).toBe("12");
    expect(withHalf(1250.5)).toBe("1,250½");
    expect(withHalf(0)).toBe("0");
  });

  test("orDash reads a missing value as a dash", () => {
    expect(orDash(whole)(undefined)).toBe("–");
    expect(orDash(whole)(3.6)).toBe("4");
  });
});

test("percent is whole", () => {
  expect(percent(0.875)).toBe("88%");
  expect(percent(1)).toBe("100%");
});

test("percent reads 0% or 100% only for exactly none or all", () => {
  expect(percent(0.996)).toBe("99%");
  expect(percent(0.004)).toBe("1%");
  expect(percent(0)).toBe("0%");
});

test("roman numerals for badge tiers", () => {
  expect([1, 2, 3, 4, 9, 14, 40, 1994].map(roman)).toEqual([
    "I",
    "II",
    "III",
    "IV",
    "IX",
    "XIV",
    "XL",
    "MCMXCIV",
  ]);
});
