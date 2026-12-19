import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { ExportFormatError, cleanText, readExport } from "./read";

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, "../fixtures/exports", name), "utf8");
const LA = { timeZone: "America/Los_Angeles" };
const UTC = { timeZone: "UTC" };

/** The one message of a one-line export. */
const oneMessage = (body: string) =>
  readExport(`12/13/26, 9:14 AM - Dave: ${body}`, UTC).messages[0];

const GEOSPORTS = "GeoSports · Dec 5th\n693 / 1,000\n🟢🟡🟢🔴🟡\nwww.geosports.app";

describe("Android export, US English", () => {
  const read = readExport(fixture("android-us.txt"), LA);

  test("separates messages from WhatsApp's own lines", () => {
    expect(read.messages).toHaveLength(11);
    expect(read.systemLines).toBe(2);
  });

  test("keeps a multi-line share whole", () => {
    expect(read.messages[0]).toEqual({
      tsUtc: "2026-12-05T17:14Z",
      sender: "Dave",
      kind: "text",
      text: GEOSPORTS,
    });
  });

  test("converts the phone's local time to UTC", () => {
    // 11:40 PM on Dec 5 in Los Angeles is already Dec 6 in UTC.
    expect(read.messages.map((message) => message.tsUtc)).toContain("2026-12-06T07:40Z");
  });

  test("marks attachments as media, with no text", () => {
    expect(read.messages[1]).toEqual({
      tsUtc: "2026-12-05T17:15Z",
      sender: "Mel",
      kind: "media",
      text: "",
    });
    expect(read.messages.filter((message) => message.kind === "media")).toHaveLength(2);
  });

  test("counts only known placeholders as media, not any text in angle brackets", () => {
    expect(oneMessage("<Media omitted>")?.kind).toBe("media");
    expect(oneMessage("<shrugs>")).toMatchObject({ kind: "text", text: "<shrugs>" });
  });

  test("keeps commentary lines with their message", () => {
    expect(read.messages[2]?.text).toBe("nice one\nbeat that tomorrow");
    expect(read.messages[5]?.text.endsWith("\nnot my best: 3 wrong before lunch")).toBe(true);
  });

  test("keeps several shares and blank lines in one message", () => {
    const text = read.messages[6]?.text ?? "";

    expect(text.startsWith("morning. two today\n\nConnections\nPuzzle #1273\n")).toBe(true);
    expect(text).toContain("\n\nGeoSports · Dec 5th\n512 / 1,000\n");
  });

  test("splits the sender at the first colon only", () => {
    expect(read.messages[7]).toMatchObject({
      sender: "Dave",
      text: "Re: yesterday, the score was 693 not 963",
    });
  });

  test("does not mistake a time inside a message for a new line", () => {
    expect(read.messages[10]?.text).toBe("see you all at 9:30 - bring snacks");
  });

  test("keeps messages repeated within a minute", () => {
    expect(read.messages.filter((message) => message.text === "lol")).toHaveLength(2);
  });
});

describe("a later export of the same chat", () => {
  test("messages in both come out identical", () => {
    const first = readExport(fixture("android-us.txt"), LA).messages;
    const later = readExport(fixture("android-later.txt"), LA).messages;

    expect(later).toHaveLength(8);
    expect(later.slice(0, 6)).toEqual(first.slice(5));
  });
});

describe("the layout", () => {
  test.each([
    ["12:05 AM", "00:05"],
    ["12:05 PM", "12:05"],
    ["11:59 PM", "23:59"],
    ["9:14\u202FPM", "21:14"],
  ])("12-hour time %s", (written, expected) => {
    const read = readExport(`12/13/26, ${written} - Dave: hi`, UTC);

    expect(read.messages[0]?.tsUtc).toBe(`2026-12-13T${expected}Z`);
  });

  test("a sender shown as a number wrapped in direction marks", () => {
    // 555-01xx numbers are reserved for fiction.
    const read = readExport("12/13/26, 9:14 AM - ‪+1 (555) 010-1234‬: hi there", UTC);

    expect(read.messages[0]).toMatchObject({ sender: "+1 (555) 010-1234", text: "hi there" });
  });

  test("a WhatsApp line quoting a name with a colon is not a message", () => {
    const read = readExport(
      [
        "12/13/26, 9:14 AM - Dave: morning",
        '12/13/26, 9:15 AM - Dave changed the subject from "Pals" to "Pals: Year 2"',
        "12/13/26, 9:16 AM - Dave changed the group name to “Pals: Year 2”",
      ].join("\n"),
      UTC,
    );

    expect(read.messages.map((message) => message.sender)).toEqual(["Dave"]);
    expect(read.systemLines).toBe(2);
  });

  test("text in angle brackets inside a longer message is still text", () => {
    const read = readExport("12/13/26, 9:14 AM - Dave: fixed it <This message was edited>", UTC);

    expect(read.messages[0]).toMatchObject({
      kind: "text",
      text: "fixed it <This message was edited>",
    });
  });

  test("a leading byte-order mark and blank first lines are ignored", () => {
    expect(readExport("﻿\n12/13/26, 9:14 AM - Dave: hi", UTC).messages).toHaveLength(1);
  });
});

describe("other layouts stop the import", () => {
  test.each([
    ["an iPhone export", "[05/12/2026, 09:14:32] Dave: hi"],
    ["a 24-hour clock", "12/5/26, 09:14 - Dave: hi"],
    ["a four-digit year", "12/5/2026, 9:14 AM - Dave: hi"],
  ])("%s", (_what, line) => {
    expect(() => readExport(line, UTC)).toThrow(ExportFormatError);
  });

  test("a later line in another layout, naming the line, instead of joining it on", () => {
    const content = "12/5/26, 9:14 AM - Dave: hi\nstill Dave\n[05/12/2026, 09:15:32] Mel: hi";

    expect(() => readExport(content, UTC)).toThrow(/^Line 3 starts like a timestamp/);
    expect(readExport(content, { ...UTC, keepUnknownTimestamps: true }).messages).toHaveLength(1);
    expect(() => readExport(fixture("android-mixed-layout.txt"), LA)).toThrow(/^Line 6 /);
  });

  test.each([
    ["an iPhone line", "[05/12/2026, 09:14:32] Mel: hi"],
    ["a 24-hour clock", "12/5/26, 09:14 - Mel: hi"],
    ["a dash between date and time", "12/5/26 - 9:15 AM - Mel: hi"],
  ])("%s on a later line", (_what, line) => {
    expect(() => readExport(`12/5/26, 9:14 AM - Dave: hi\n${line}`, UTC)).toThrow(/^Line 2 /);
  });

  test.each(["12/25/26 party?", "3-4-5 triangle", "1.2.3 is out", "2026-12-07 10:00 standup"])(
    "not chat text that starts with numbers: %s",
    (line) => {
      const read = readExport(`12/5/26, 9:14 AM - Dave: hi\n${line}`, UTC);
      expect(read.messages[0]?.text).toBe(`hi\n${line}`);
    },
  );

  test("a timestamp that is not a real date or time", () => {
    expect(() => readExport("13/5/26, 9:14 AM - Dave: hi", UTC)).toThrow(
      "not a real date and time",
    );
    expect(() => readExport("12/5/26, 13:14 PM - Dave: hi", UTC)).toThrow(
      "not a real date and time",
    );
  });
});

describe("time zones", () => {
  const NEW_YORK = { timeZone: "America/New_York" };

  test("uses the zone's offset on that date, summer and winter", () => {
    expect(readExport("7/15/26, 9:00 AM - Dave: a", NEW_YORK).messages[0]?.tsUtc).toBe(
      "2026-07-15T13:00Z",
    );
    expect(readExport("12/15/26, 9:00 AM - Dave: a", NEW_YORK).messages[0]?.tsUtc).toBe(
      "2026-12-15T14:00Z",
    );
  });

  test("a local time that happens twice takes the first", () => {
    // Clocks go back at 2:00 on Nov 1, 2026, so 1:30 happens twice.
    expect(
      readExport("11/1/26, 1:30 AM - Dave: a\n11/13/26, 1:30 AM - Dave: b", NEW_YORK).messages[0]
        ?.tsUtc,
    ).toBe("2026-11-01T05:30Z");
  });

  test("a local time that never happens moves forward", () => {
    // Clocks go forward at 2:00 on Mar 8, 2026, so 2:30 does not exist.
    expect(
      readExport("3/8/26, 2:30 AM - Dave: a\n3/13/26, 2:30 AM - Dave: b", NEW_YORK).messages[0]
        ?.tsUtc,
    ).toBe("2026-03-08T07:30Z");
  });

  test("an unknown zone is an error", () => {
    expect(() => readExport("12/13/26, 9:14 AM - Dave: hi", { timeZone: "Mars/Olympus" })).toThrow(
      RangeError,
    );
  });
});

describe("files that are not exports", () => {
  test("ordinary text", () => {
    expect(() => readExport("Dear diary,\ntoday was fine.", UTC)).toThrow(
      "does not look like an export",
    );
  });

  test("an empty file", () => {
    expect(() => readExport("", UTC)).toThrow("has no messages");
    expect(() => readExport("\n\n", UTC)).toThrow("has no messages");
  });
});

describe("cleanText", () => {
  test("removes direction marks, trailing spaces and CR, and composes accents", () => {
    expect(cleanText("‎hello  \r\nworld ‬\n")).toBe("hello\nworld");
    expect(cleanText("café")).toBe("café");
  });

  test("leaves emoji, inner spacing and blank lines alone", () => {
    expect(cleanText("T   I   G\n\n🟢🟡")).toBe("T   I   G\n\n🟢🟡");
  });
});
