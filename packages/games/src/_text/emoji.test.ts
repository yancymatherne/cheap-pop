import { describe, expect, test } from "vitest";
import { canonicalEmoji, splitEmoji } from "./emoji";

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
