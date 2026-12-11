import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { formatSummary, mask, summarizeExport } from "./inspect";

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, "../fixtures/exports", name), "utf8");
const android = () =>
  summarizeExport(fixture("android-us.txt"), { timeZone: "America/Los_Angeles" });

describe("mask", () => {
  test("hides letters and digits, keeps the shape", () => {
    expect(mask("Dave Smith")).toBe("aaaa aaaaa");
    expect(mask("+1 (555) 010-1234")).toBe("+9 (999) 999-9999"); // leak-check: fake
    expect(mask("12/5/26, 9:14 AM - José: ok")).toBe("99/9/99, 9:99 aa - aaaa: aa");
  });

  test("hides emoji and invisible marks", () => {
    expect(mask("🟢🟡 nice")).toBe("□□ aaaa");
    expect(mask("‎image omitted")).toBe("·aaaaa aaaaaaa");
  });
});

describe("summarizeExport", () => {
  test("counts what the reader found", () => {
    expect(android()).toMatchObject({
      dateOrder: "MDY",
      firstTsUtc: "2026-12-05T17:14Z",
      lastTsUtc: "2026-12-13T15:30Z",
      messages: 11,
      text: 9,
      media: 2,
      systemLines: 2,
      outOfOrder: 0,
      unreadTimestamps: [],
      possibleMedia: [],
    });
    expect(android().senders).toHaveLength(4);
    expect(android().shareMarkers["/ 1,000"]).toBe(4);
  });

  test("counts what each game reads", () => {
    const geosports = android().games.find((game) => game.id === "geosports");

    expect(geosports?.shares).toBeGreaterThan(0);
    expect(formatSummary(android())).toContain(`geosports        ${geosports?.shares} shares`);
  });

  test("tells contact names from numbers", () => {
    const summary = summarizeExport(
      "12/13/26, 9:14 AM - +1 (555) 010-1234: hi\n12/13/26, 9:15 AM - Dave: hi",
      {
        timeZone: "UTC",
      },
    );

    expect(summary.senders.map((sender) => [sender.kind, sender.shape])).toEqual([
      ["number", "+9 (999) 999-9999"], // leak-check: fake
      ["name", "aaaa"],
    ]);
  });

  test("flags a line that starts like a timestamp but is not one the reader knows", () => {
    // A layout the reader does not handle: a dash between date and time.
    const summary = summarizeExport(
      "12/13/26, 9:14 AM - Dave: hi\n12/13/26 - 9:15 AM - Mel: secret words",
      {
        timeZone: "UTC",
      },
    );

    expect(summary.messages).toBe(1);
    expect(summary.unreadTimestamps).toEqual(["99/99/99 - 9:99 aa - aaa: aaaaaa aaaaa"]);
  });

  test("flags a short message that looks like a missed attachment", () => {
    const summary = summarizeExport(
      "12/13/26, 9:14 AM - Dave: IMG-20261213-WA0001.jpg (file attached)",
      {
        timeZone: "UTC",
      },
    );

    expect(summary.possibleMedia).toEqual(["aaa-99999999-aa9999.aaa (aaaa aaaaaaaa)"]);
  });

  test("flags senders with very few messages", () => {
    expect(android().oddSenders).toEqual(["aaaaa (2)"]);
  });
});

describe("mentions", () => {
  test("are counted by form and shown only as masked shapes", () => {
    const content = [
      "12/13/26, 9:14 AM - Dave: nice one @\u2068Mel Jones\u2069 and @\u2068+1 (555) 010-1234\u2069",
      "12/13/26, 9:15 AM - Mel: thanks @15550101234", // leak-check: fake
      "12/13/26, 9:16 AM - Sam: @dave you too, mail me at sam@example.com or see https://x.example/@sam",
    ].join("\n");
    const summary = summarizeExport(content, { timeZone: "UTC" });

    expect(summary.mentions).toEqual({
      wrapped: 2,
      digits: 1,
      other: 1,
      shapes: ["@·aaa aaaaa·", "@·+9 (999) 999-9999·", "@99999999999", "@aaaa"], // leak-check: fake
    });
    expect(formatSummary(summary)).not.toMatch(/Mel Jones|555|dave/);
  });

  test("none in the fixtures", () => {
    expect(android().mentions).toEqual({ wrapped: 0, digits: 0, other: 0, shapes: [] });
  });
});

describe("the printed summary gives nothing away", () => {
  test.each(["android-us.txt", "ios-uk.txt"])("%s", (name) => {
    const zone = name.startsWith("ios") ? "Europe/London" : "America/Los_Angeles";
    const output = formatSummary(summarizeExport(fixture(name), { timeZone: zone }));

    for (const secret of [
      "Dave",
      "Mel",
      "Sam",
      "Priya",
      "Puzzle Pals",
      "GeoSports",
      "693",
      "lol",
      "snacks",
    ]) {
      expect(output).not.toContain(secret);
    }
    expect(output).not.toMatch(/[🟢🟡🔴🟨🟩🟦🟪🏆📜]/u);
  });
});
