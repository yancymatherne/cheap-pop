import { describe, expect, test } from "vitest";
import { canonicalEmoji, sameEmoji, splitEmoji, standardContrast } from "./emoji";

describe("canonicalEmoji", () => {
  test.each([
    ["⬜️", "⬜"],
    ["✔️", "✅"],
    ["✔", "✅"],
    ["☑️", "✅"],
    ["✖️", "❌"],
    ["❎", "❌"],
    ["◻️", "⬜"],
    ["◼️", "⬛"],
    ["✅", "✅"],
    ["💔", "💔"],
  ])("%s becomes %s", (input, expected) => {
    expect(canonicalEmoji(input)).toBe(expected);
  });

  test("rewrites inside longer text and leaves the rest", () => {
    expect(canonicalEmoji("Dalí: Dec 7 ✔️")).toBe("Dalí: Dec 7 ✅");
  });
});

describe("sameEmoji", () => {
  test("the pairs called out in the catalog", () => {
    expect(sameEmoji("⬜️", "⬜")).toBe(true);
    expect(sameEmoji("✅", "✔️")).toBe(true);
  });

  test("different emoji stay different", () => {
    expect(sameEmoji("✅", "❌")).toBe(false);
    expect(sameEmoji("🟢", "🟡")).toBe(false);
  });
});

describe("standardContrast", () => {
  test("maps the high-contrast palette to the standard one", () => {
    expect(standardContrast("🟧⬛🟦🟧🟧")).toBe("🟩⬛🟨🟩🟩");
  });

  test("leaves standard colors alone", () => {
    expect(standardContrast("🟩⬛🟨⬜🟪")).toBe("🟩⬛🟨⬜🟪");
  });
});

describe("splitEmoji", () => {
  test("one item per emoji in the catalog's round rows", () => {
    expect(splitEmoji("🟢🟡🟢🔴🟡")).toEqual(["🟢", "🟡", "🟢", "🔴", "🟡"]);
    expect(splitEmoji("🏆🏆🏆🟡🟢")).toHaveLength(5);
    expect(splitEmoji("📜🟢📜🟢📜")).toHaveLength(5);
    expect(splitEmoji("🟢🎬🟡🟢🟡")).toHaveLength(5);
  });

  test("ignores spaces and text between emoji", () => {
    expect(splitEmoji("✅ ✅ ✅ ✅ 💔 ✅ ✅ ✅ ✅ 🎉")).toHaveLength(10);
    expect(splitEmoji("87🎓 87🎓 75😂 91👑 85💫")).toEqual(["🎓", "🎓", "😂", "👑", "💫"]);
  });

  test("returns canonical forms", () => {
    expect(splitEmoji("⬜️⬜️ ✔️")).toEqual(["⬜", "⬜", "✅"]);
  });

  test("keeps multi-part emoji whole", () => {
    expect(splitEmoji("👍🏽👨‍👩‍👧🇺🇸")).toEqual(["👍🏽", "👨‍👩‍👧", "🇺🇸"]);
    expect(splitEmoji("1️⃣2️⃣")).toEqual(["1⃣", "2⃣"]);
  });

  test("text without emoji gives nothing", () => {
    expect(splitEmoji("693 / 1,000")).toEqual([]);
  });
});
