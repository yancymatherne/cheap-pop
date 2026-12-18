import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { SHARE_DATE_PATTERN, toShareDate } from "./dates";
import { normalizeText } from "./normalize";

/** A date read from text that is a date and nothing else, as a parser's line would. */
const WHOLE = new RegExp(`^\\s*${SHARE_DATE_PATTERN}\\s*$`, "i");
function parseShareDate(text: string) {
  const match = WHOLE.exec(text);
  return match ? toShareDate(match[1], match[2], match[3]) : null;
}

/** The first date in a longer text, as a header pattern would find it. */
const ANYWHERE = new RegExp(SHARE_DATE_PATTERN, "i");
function findShareDate(text: string) {
  const match = ANYWHERE.exec(text);
  if (!match) return null;
  const date = toShareDate(match[1], match[2], match[3]);
  return date ? { date, start: match.index, end: match.index + match[0].length } : null;
}

describe("SHARE_DATE_PATTERN, as a whole line", () => {
  test.each([
    // The five shapes listed in the catalog.
    ["Dec 7th", { month: 12, day: 7 }],
    ["September 3rd", { month: 9, day: 3 }],
    ["December 7", { month: 12, day: 7 }],
    ["Dec. 7, 2026", { month: 12, day: 7, year: 2026 }],
    ["Dec 7, 2026", { month: 12, day: 7, year: 2026 }],
    // Others in the samples and close variants.
    ["Oct 27", { month: 10, day: 27 }],
    ["October 27", { month: 10, day: 27 }],
    ["Dec 1st", { month: 12, day: 1 }],
    ["Dec 2nd", { month: 12, day: 2 }],
    ["Dec 22nd", { month: 12, day: 22 }],
    ["Dec 31st", { month: 12, day: 31 }],
    ["Sept 3", { month: 9, day: 3 }],
    ["Sept. 3rd", { month: 9, day: 3 }],
    ["May 5", { month: 5, day: 5 }],
    ["DEC 7", { month: 12, day: 7 }],
    ["december 07", { month: 12, day: 7 }],
    ["Dec 7 2026", { month: 12, day: 7, year: 2026 }],
    ["  Dec. 7, 2026 ", { month: 12, day: 7, year: 2026 }],
    ["Feb 29", { month: 2, day: 29 }],
    ["Feb 29, 2028", { month: 2, day: 29, year: 2028 }],
  ])("%s", (text, expected) => {
    expect(parseShareDate(text)).toEqual(expected);
  });

  test.each([
    [
      "every month, in full",
      [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
    ],
    [
      "every month, abbreviated",
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    ],
  ])("%s", (_label, names) => {
    expect(names.map((name) => parseShareDate(`${name} 9`)?.month)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12,
    ]);
  });

  test.each([
    "",
    "Dec",
    "7 Dec",
    "Decem 7",
    "Dec 0",
    "Dec 32",
    "Feb 30",
    "Apr 31",
    "Feb 29, 2026",
    "Dec 7th and more",
    "12/7/2026",
    "Marching 5",
  ])("%j is not a date", (text) => {
    expect(parseShareDate(text)).toBeNull();
  });
});

describe("SHARE_DATE_PATTERN, inside a line", () => {
  test.each([
    ["GeoSports · Dec 7th", { month: 12, day: 7 }, "Dec 7th"],
    ["www.maptap.gg December 7", { month: 12, day: 7 }, "December 7"],
    ["MapTap Challenge Round - Oct 27", { month: 10, day: 27 }, "Oct 27"],
    ["REVEALED: Dec 7, 2026", { month: 12, day: 7, year: 2026 }, "Dec 7, 2026"],
    ["Salvador Dalí: Dec 7 ✅", { month: 12, day: 7 }, "Dec 7"],
  ])("%s", (line, expected, matched) => {
    const found = findShareDate(line);

    expect(found?.date).toEqual(expected);
    expect(line.slice(found?.start, found?.end)).toBe(matched);
  });

  test("does not take a following number for the year", () => {
    expect(findShareDate("Dec 7\n693 / 1,000")?.date).toEqual({ month: 12, day: 7 });
    expect(findShareDate("Dec 7 852")?.date).toEqual({ month: 12, day: 7 });
  });

  test("does not find a date inside other words or numbers", () => {
    expect(findShareDate("Marching 5 steps")).toBeNull();
    expect(findShareDate("december")).toBeNull();
    expect(findShareDate("Dec 123")).toBeNull();
    expect(findShareDate("693 / 1,000")).toBeNull();
  });
});

describe("SHARE_DATE_PATTERN", () => {
  test("can be embedded in a parser's own pattern", () => {
    const header = new RegExp(`^GeoSports · ${SHARE_DATE_PATTERN}$`, "im");
    const match = header.exec("hi\nGeoSports · Dec 7th\n693 / 1,000");

    expect(toShareDate(match?.[1], match?.[2], match?.[3])).toEqual({ month: 12, day: 7 });
  });
});

describe("the catalog", () => {
  // Every sample share in docs/research/07 sits in a fenced block. Any line there that
  // names a month must be readable, so a new shape in the catalog fails here first.
  const catalog = readFileSync(
    join(import.meta.dirname, "../../../../docs/research/07-game-catalog.md"),
    "utf8",
  );
  const blocks = [...catalog.matchAll(/```\n([\s\S]*?)```/g)].map((match) => match[1] ?? "");
  const monthLines = blocks
    .flatMap((block) => normalizeText(block).split("\n"))
    .filter((line) =>
      /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? \d/i.test(line),
    );

  test("has sample shares with dates", () => {
    expect(blocks.length).toBeGreaterThan(10);
    expect(monthLines.length).toBeGreaterThan(10);
  });

  test.each([...new Set(monthLines)])("reads the date in %j", (line) => {
    expect(findShareDate(line)).not.toBeNull();
  });

  test("reads each shape the catalog lists in its notes", () => {
    const listed = /Dates come in many shapes:\*\* (.*?)\. Some include/.exec(catalog)?.[1] ?? "";
    const shapes = [...listed.matchAll(/`([^`]+)`/g)].map((match) => match[1] ?? "");

    expect(shapes).toHaveLength(5);
    expect(shapes.map((shape) => parseShareDate(shape))).not.toContain(null);
  });
});
