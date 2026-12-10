import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { ExportFormatError, cleanText, readExport } from "./read";

const fixture = (name: string) =>
  readFileSync(join(import.meta.dirname, "../fixtures/exports", name), "utf8");
const LA = { timeZone: "America/Los_Angeles" };
const LONDON = { timeZone: "Europe/London" };
const UTC = { timeZone: "UTC" };

const GEOSPORTS = "GeoSports · Dec 5th\n693 / 1,000\n🟢🟡🟢🔴🟡\nwww.geosports.app";

describe("Android export, US English", () => {
  const read = readExport(fixture("android-us.txt"), LA);

  test("detects month-first dates", () => {
    expect(read.dateOrder).toBe("MDY");
  });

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

describe("iPhone export, UK English", () => {
  const read = readExport(fixture("ios-uk.txt"), LONDON);

  test("detects day-first dates", () => {
    expect(read.dateOrder).toBe("DMY");
  });

  test("drops the notice written under the group's name", () => {
    expect(read.systemLines).toBe(1);
    expect(read.messages.map((message) => message.sender)).not.toContain("Puzzle Pals");
  });

  test("reads bracketed timestamps, dropping seconds", () => {
    expect(read.messages[0]?.tsUtc).toBe("2026-12-05T18:01Z");
    expect(read.messages).toHaveLength(8);
  });

  test("handles CRLF line ends and direction marks", () => {
    expect(
      read.messages[0]?.text.startsWith("GeoHistory · Dec 5th\n967 / 1,000\n📜🟢🟢🟢🟢\n"),
    ).toBe(true);
    expect(read.messages.every((message) => !/[\r‎]/.test(message.text + message.sender))).toBe(
      true,
    );
  });

  test("marks a line that starts with a direction mark as media", () => {
    expect(read.messages[4]).toEqual({
      tsUtc: "2026-12-13T15:06Z",
      sender: "Priya",
      kind: "media",
      text: "",
    });
  });
});

describe("the two exports describe the same chat", () => {
  test("messages in both come out identical", () => {
    const android = readExport(fixture("android-us.txt"), LA).messages;
    const ios = readExport(fixture("ios-uk.txt"), LONDON).messages;

    expect(ios.slice(0, 6)).toEqual(android.slice(5));
  });
});

describe("other layouts", () => {
  test("dots and a 24-hour clock", () => {
    const read = readExport(
      "05.12.26, 09:14 - Dave: hallo\n13.12.26, 23:02 - Mel: <Medien ausgeschlossen>",
      UTC,
    );

    expect(read.dateOrder).toBe("DMY");
    expect(read.messages).toEqual([
      { tsUtc: "2026-12-05T09:14Z", sender: "Dave", kind: "text", text: "hallo" },
      { tsUtc: "2026-12-13T23:02Z", sender: "Mel", kind: "media", text: "" },
    ]);
  });

  test("year-first dates", () => {
    const read = readExport("2026-12-05, 09:14 - Dave: hi", UTC);

    expect(read.dateOrder).toBe("YMD");
    expect(read.messages[0]?.tsUtc).toBe("2026-12-05T09:14Z");
  });

  test.each([
    ["12:05 AM", "00:05"],
    ["12:05 PM", "12:05"],
    ["1:05 a.m.", "01:05"],
    ["11:59 p. m.", "23:59"],
    ["9:14 PM", "21:14"],
    ["9:14pm", "21:14"],
  ])("12-hour time %s", (written, expected) => {
    const read = readExport(`12/13/26, ${written} - Dave: hi`, UTC);

    expect(read.messages[0]?.tsUtc).toBe(`2026-12-13T${expected}Z`);
  });

  test("iOS attachment types and file attachments", () => {
    const lines = ["GIF omitted", "sticker omitted", "<attached: 00000012-PHOTO.jpg>"].map(
      (text, n) => `[13/12/2026, 10:0${n}:00] Sam: ‎${text}`,
    );

    expect(readExport(lines.join("\n"), UTC).messages.map((message) => message.kind)).toEqual([
      "media",
      "media",
      "media",
    ]);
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

describe("date order", () => {
  test("a month above 12 settles it", () => {
    expect(readExport("5/12/26, 09:14 - Dave: a\n5/13/26, 09:14 - Dave: b", UTC).dateOrder).toBe(
      "MDY",
    );
    expect(readExport("12/5/26, 09:14 - Dave: a\n13/5/26, 09:14 - Dave: b", UTC).dateOrder).toBe(
      "DMY",
    );
  });

  test("otherwise the order in which time never runs backwards wins", () => {
    // Month-first: Jan 12 then Feb 1. Day-first would be Dec 1 then Jan 2 of the same year.
    const read = readExport("1/12/26, 09:14 - Dave: a\n2/1/26, 09:14 - Dave: b", UTC);

    expect(read.dateOrder).toBe("MDY");
    expect(read.messages.map((message) => message.tsUtc)).toEqual([
      "2026-01-12T09:14Z",
      "2026-02-01T09:14Z",
    ]);
  });

  test("a file that reads both ways is an error, not a guess", () => {
    const ambiguous = "5/6/26, 09:14 - Dave: a\n5/7/26, 09:14 - Dave: b";

    expect(() => readExport(ambiguous, UTC)).toThrow(ExportFormatError);
    expect(() => readExport(ambiguous, UTC)).toThrow("day-first or month-first");
  });

  test("an ambiguous file can be read by stating the order", () => {
    const ambiguous = "5/6/26, 09:14 - Dave: a";

    expect(readExport(ambiguous, { ...UTC, dateOrder: "MDY" }).messages[0]?.tsUtc).toBe(
      "2026-05-06T09:14Z",
    );
    expect(readExport(ambiguous, { ...UTC, dateOrder: "DMY" }).messages[0]?.tsUtc).toBe(
      "2026-06-05T09:14Z",
    );
  });

  test("a stated order that makes an impossible date is an error", () => {
    expect(() => readExport("5/13/26, 09:14 - Dave: a", { ...UTC, dateOrder: "DMY" })).toThrow(
      "not valid when read as DMY",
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
      "does not look like a WhatsApp chat export",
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
