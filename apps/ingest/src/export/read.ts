/**
 * Reads a WhatsApp "Export chat" text file into messages.
 *
 * The format is not documented and varies with the exporting phone: Android and iOS
 * lay lines out differently, and the date order, separators and clock style follow
 * the phone's language and region. So nothing is assumed per file; the date order is
 * detected from the file's own contents.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { Temporal } from "@cheap-pop/core";

/** The order of the numbers in a file's dates. */
export type DateOrder = "DMY" | "MDY" | "YMD";

/** One message from an export. */
export interface ExportMessage {
  /** When it was sent, in UTC, to the minute: `2026-12-05T17:14Z`. Exports carry no finer detail worth keeping. */
  tsUtc: string;
  /** The sender exactly as the exporting phone shows them: a contact name or a phone number. */
  sender: string;
  /** `media` for an attachment placeholder such as `<Media omitted>`; otherwise `text`. */
  kind: "text" | "media";
  /** The message text, lightly cleaned (see {@link cleanText}). Empty for media. */
  text: string;
}

/** The result of reading one export file. */
export interface ExportRead {
  /** The date order the file was found to use. */
  dateOrder: DateOrder;
  /** The time zone the file's timestamps were read in. */
  timeZone: string;
  messages: ExportMessage[];
  /** Lines from WhatsApp itself (joins, encryption notices), which are not messages. */
  systemLines: number;
}

export interface ReadOptions {
  /**
   * IANA zone of the phone that made the export. Export timestamps are in that phone's
   * local time, not the sender's.
   */
  timeZone: string;
  /** Use this date order instead of detecting it. Needed only when a file is ambiguous. */
  dateOrder?: DateOrder;
}

/** Thrown when an export cannot be read. The message says what to do about it. */
export class ExportFormatError extends Error {
  override name = "ExportFormatError";
}

interface RawStamp {
  parts: [number, number, number];
  hour: number;
  minute: number;
}

interface RawEntry {
  stamp: RawStamp;
  /** Everything after the timestamp, with continuation lines joined on. */
  body: string;
}

// Invisible direction marks WhatsApp wraps around names, numbers and some lines.
const DIRECTION_MARKS = /[‎‏‪-‮⁦-⁩]/g;

const LEADING_MARKS = /^[\u200E\u200F\u202A-\u202E\u2066-\u2069]+/;

const DATE = String.raw`(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})`;
const TIME = String.raw`(\d{1,2})[:.](\d{2})(?:[:.]\d{2})?(?:[\s ]*([AaPp])\.?\s?[Mm]\.?)?`;
// Android: "12/5/26, 9:14 AM - ..."   iOS: "[05/12/2026, 09:14:32] ..."
const ANDROID_LINE = new RegExp(String.raw`^${DATE},?\s+${TIME}\s+-\s(.*)$`, "s");
const IOS_LINE = new RegExp(String.raw`^\[${DATE},?\s+${TIME}\]\s(.*)$`, "s");

// "<Media omitted>" in any language is a whole message in angle brackets; iOS names the type.
const MEDIA_ANDROID = /^<[^<>\n]{3,60}>$/;
const MEDIA_IOS = /^(?:image|video|GIF|audio|sticker|document|Contact card) omitted$/i;
const ATTACHED = /^<attached: [^<>\n]+>$/;

/**
 * Cleans message text without changing what it says: removes invisible direction
 * marks, uses `\n` line ends, drops trailing spaces on each line, and normalizes
 * Unicode to NFC. This is what makes the same message from two exports compare equal.
 */
export function cleanText(text: string): string {
  return text
    .replace(DIRECTION_MARKS, "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim()
    .normalize("NFC");
}

function matchLine(line: string): RawEntry | null {
  const match = ANDROID_LINE.exec(line) ?? IOS_LINE.exec(line);
  if (!match) return null;
  const [, a, b, c, hourText, minuteText, meridiem, body] = match;
  let hour = Number(hourText);
  if (meridiem) {
    const pm = meridiem.toLowerCase() === "p";
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (pm ? 12 : 0);
  }
  const minute = Number(minuteText);
  if (hour > 23 || minute > 59) return null;
  return { stamp: { parts: [Number(a), Number(b), Number(c)], hour, minute }, body: body ?? "" };
}

function toYmd(parts: RawStamp["parts"], order: DateOrder): [number, number, number] {
  const [a, b, c] = parts;
  const [year, month, day] = order === "DMY" ? [c, b, a] : order === "MDY" ? [c, a, b] : [a, b, c];
  return [year < 100 ? 2000 + year : year, month, day];
}

function isRealDate(year: number, month: number, day: number): boolean {
  try {
    Temporal.PlainDate.from({ year, month, day }, { overflow: "reject" });
    return true;
  } catch {
    return false;
  }
}

/** A sortable number for a timestamp read with the given order, or `null` if that makes no real date. */
function ordinal(stamp: RawStamp, order: DateOrder): number | null {
  const [year, month, day] = toYmd(stamp.parts, order);
  if (year < 2009 || year > 2100 || !isRealDate(year, month, day)) return null;
  // YYYYMMDDhhmm as a number: later stamps are larger.
  return (((year * 100 + month) * 100 + day) * 100 + stamp.hour) * 100 + stamp.minute;
}

/**
 * Works out a file's date order from its timestamps.
 *
 * An order is ruled out if it turns any line into an impossible date (a month above
 * 12). If more than one order survives, the file's own ordering decides: messages are
 * exported oldest first, so the right order is the one in which time never runs
 * backwards.
 *
 * @throws {ExportFormatError} If no order fits, or if the file gives no way to choose.
 */
export function detectDateOrder(stamps: RawStamp[]): DateOrder {
  const candidates: DateOrder[] = stamps.some((stamp) => stamp.parts[0] > 31)
    ? ["YMD"]
    : ["DMY", "MDY"];

  const possible = candidates.filter((order) =>
    stamps.every((stamp) => ordinal(stamp, order) !== null),
  );
  if (possible.length === 1 && possible[0]) return possible[0];
  if (possible.length === 0) {
    throw new ExportFormatError("The dates in this export do not fit any known date order.");
  }

  const inOrder = possible.filter((order) => {
    let previous = -Infinity;
    return stamps.every((stamp) => {
      const current = ordinal(stamp, order) ?? previous;
      const ok = current >= previous;
      previous = current;
      return ok;
    });
  });
  if (inOrder.length === 1 && inOrder[0]) return inOrder[0];

  throw new ExportFormatError(
    "Cannot tell whether this export writes dates day-first or month-first: every date " +
      "reads as valid both ways. Say which it is (DMY or MDY).",
  );
}

function toUtcMinute(stamp: RawStamp, order: DateOrder, timeZone: string): string {
  const [year, month, day] = toYmd(stamp.parts, order);
  // "compatible" is what clocks do for a local time that happens twice or never (DST).
  const zoned = Temporal.ZonedDateTime.from(
    { timeZone, year, month, day, hour: stamp.hour, minute: stamp.minute },
    { disambiguation: "compatible" },
  );
  return `${zoned.toInstant().toString({ smallestUnit: "minute" }).slice(0, 16)}Z`;
}

function isMedia(text: string): boolean {
  return MEDIA_ANDROID.test(text) || MEDIA_IOS.test(text) || ATTACHED.test(text);
}

/**
 * Reads the text of an export file.
 *
 * Lines that do not start with a timestamp continue the message above them, so
 * multi-line messages (most puzzle shares) come back whole. Lines from WhatsApp itself
 * are counted and left out.
 *
 * @throws {ExportFormatError} If the file has no message lines, or its dates cannot be read.
 * @throws {RangeError} If `timeZone` is not a zone the runtime knows.
 */
export function readExport(content: string, options: ReadOptions): ExportRead {
  const entries: RawEntry[] = [];
  for (const rawLine of content.replace(/^﻿/, "").split(/\r\n|\n|\r/)) {
    // iOS starts some lines with a direction mark; it is not part of the timestamp.
    const entry = matchLine(rawLine.replace(LEADING_MARKS, ""));
    if (entry) {
      entries.push(entry);
    } else if (entries.length > 0) {
      const last = entries[entries.length - 1];
      if (last) last.body += `\n${rawLine}`;
    } else if (rawLine.trim() !== "") {
      throw new ExportFormatError(
        "This does not look like a WhatsApp chat export: the first line has no timestamp.",
      );
    }
  }
  if (entries.length === 0) throw new ExportFormatError("This export has no messages.");

  const dateOrder = options.dateOrder ?? detectDateOrder(entries.map((entry) => entry.stamp));

  const messages: ExportMessage[] = [];
  let systemLines = 0;
  for (const entry of entries) {
    if (ordinal(entry.stamp, dateOrder) === null) {
      throw new ExportFormatError(`A date in this export is not valid when read as ${dateOrder}.`);
    }
    // "Sender: text". A line from WhatsApp itself has no sender.
    const split = /^([^:\n]{1,80}?): ?(.*)$/s.exec(entry.body);
    if (!split) {
      systemLines += 1;
      continue;
    }
    const sender = cleanText(split[1] ?? "");
    // A line from WhatsApp that quotes a name someone typed can hold a colon:
    // 'Dave changed the subject from "Pals" to "Pals: Year 2"'. Senders have no quotes.
    if (/["“”]/.test(sender)) {
      systemLines += 1;
      continue;
    }
    const rawText = split[2] ?? "";
    const text = cleanText(rawText);
    const media = isMedia(text);
    // iOS writes its own notices under a sender's or the group's name, marked by a
    // leading direction mark. Attachments carry the same mark, so they are checked first.
    if (!media && rawText.startsWith("\u200E")) {
      systemLines += 1;
      continue;
    }
    messages.push({
      tsUtc: toUtcMinute(entry.stamp, dateOrder, options.timeZone),
      sender,
      kind: media ? "media" : "text",
      text: media ? "" : text,
    });
  }

  return { dateOrder, timeZone: options.timeZone, messages, systemLines };
}
