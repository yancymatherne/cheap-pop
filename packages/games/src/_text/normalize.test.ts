import { describe, expect, test } from "vitest";
import { normalizeText, stripVariationSelectors } from "./normalize";

describe("stripVariationSelectors", () => {
  test("makes emoji that differ only in presentation equal", () => {
    expect(stripVariationSelectors("⬜️")).toBe("⬜");
    expect(stripVariationSelectors("✔️")).toBe("✔");
    expect(stripVariationSelectors("☑︎")).toBe("☑");
  });

  test("keeps joined emoji whole", () => {
    expect(stripVariationSelectors("👨‍👩‍👧")).toBe("👨‍👩‍👧");
  });
});

describe("normalizeText", () => {
  test("trims lines and collapses runs of spaces", () => {
    expect(normalizeText(" T   I   G   H   T   R   O   P   E \nDec. 7, 2026 ")).toBe(
      "T I G H T R O P E\nDec. 7, 2026",
    );
  });

  test("turns every kind of space into a plain one", () => {
    expect(normalizeText("a b c\td e　f")).toBe("a b c d e f");
  });

  test("unifies line ends", () => {
    expect(normalizeText("a\r\nb\rc\nd")).toBe("a\nb\nc\nd");
  });

  test("keeps single blank lines, collapses longer gaps, drops outer ones", () => {
    expect(normalizeText("\n\na\n\nb\n\n\n\nc\n \n")).toBe("a\n\nb\n\nc");
  });

  test("removes invisible marks", () => {
    expect(normalizeText("﻿‎a​b⁨c⁩")).toBe("abc");
  });

  test("straightens curly quotes and apostrophes", () => {
    expect(normalizeText("I couldn’t solve it.  Can you? “yes”")).toBe(
      'I couldn\'t solve it. Can you? "yes"',
    );
  });

  test("strips variation selectors from a grid", () => {
    expect(normalizeText("⬜️⬜️⬜️\n⬜️")).toBe("⬜⬜⬜\n⬜");
  });

  test("composes accents", () => {
    expect(normalizeText("Salvador Dalí: Dec 7 ✅")).toBe("Salvador Dalí: Dec 7 ✅");
  });

  test("leaves an already tidy share alone, and is stable when run twice", () => {
    const share = "GeoSports · Dec 7th\n693 / 1,000\n🟢🟡🟢🔴🟡\nwww.geosports.app";

    expect(normalizeText(share)).toBe(share);
    expect(normalizeText(normalizeText(" a   b \r\n\r\n\r\n c️ "))).toBe("a b\n\nc");
  });
});
