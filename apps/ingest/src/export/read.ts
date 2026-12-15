/**
 * Reads a WhatsApp "Export chat" text file into messages.
 *
 * One person exports the chat, from an Android phone set to US English, so one layout is
 * read: `12/7/26, 6:05 PM - Sender: text`, month first, with a narrow no-break space
 * before AM/PM. An export from another phone stops ingest instead of being misread;
 * supporting one would mean another line pattern here.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { Temporal } from "@cheap-pop/core";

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
}

/** Thrown when an export cannot be read. The message says what to do about it. */
export class ExportFormatError extends Error {
  override name = "ExportFormatError";
}

interface Entry {
  /** When the line was written, in the exporting phone's local time. */
  at: Temporal.PlainDateTime;
  /** Everything after the timestamp, with continuation lines joined on. */
  body: string;
}

// Invisible direction marks WhatsApp wraps around names and numbers.
const DIRECTION_MARKS = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

/**
 * `12/7/26, 6:05 PM - ...`: month/day/two-digit year and a 12-hour clock. Current Android
 * puts a narrow no-break space before AM/PM; older versions a plain one.
 */
const LINE =
  /^(?<month>\d{1,2})\/(?<day>\d{1,2})\/(?<year>\d{2}), (?<hour>\d{1,2}):(?<minute>\d{2})[ \u202F](?<half>[AP]M) - (?<body>.*)$/s;

// "<Media omitted>" is a whole message in angle brackets.
const MEDIA = /^<[^<>\n]{3,60}>$/;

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

/**
 * The line's timestamp and body, or `null` for a line that continues the message above.
 *
 * @throws {ExportFormatError} If the line has a timestamp that is not a real date and time.
 */
function matchLine(line: string): Entry | null {
  const parts = LINE.exec(line)?.groups;
  if (!parts) return null;
  const hour = Number(parts["hour"]);
  try {
    if (hour < 1 || hour > 12) throw new RangeError("hour");
    const at = Temporal.PlainDateTime.from(
      {
        year: 2000 + Number(parts["year"]),
        month: Number(parts["month"]),
        day: Number(parts["day"]),
        hour: (hour % 12) + (parts["half"] === "PM" ? 12 : 0),
        minute: Number(parts["minute"]),
      },
      { overflow: "reject" },
    );
    return { at, body: parts["body"] ?? "" };
  } catch {
    throw new ExportFormatError("A timestamp in this export is not a real date and time.");
  }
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
  const entries: Entry[] = [];
  for (const line of content.replace(/^\uFEFF/, "").split(/\r\n|\n|\r/)) {
    const entry = matchLine(line);
    if (entry) {
      entries.push(entry);
    } else if (entries.length > 0) {
      const last = entries[entries.length - 1];
      if (last) last.body += `\n${line}`;
    } else if (line.trim() !== "") {
      throw new ExportFormatError(
        "This does not look like an export from the group's phone: the first line has no " +
          "`12/7/26, 6:05 PM - ` timestamp.",
      );
    }
  }
  if (entries.length === 0) throw new ExportFormatError("This export has no messages.");

  const messages: ExportMessage[] = [];
  let systemLines = 0;
  for (const entry of entries) {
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
    const text = cleanText(split[2] ?? "");
    const media = MEDIA.test(text);
    // "compatible" is what clocks do for a local time that happens twice or never (DST).
    const tsUtc = entry.at
      .toZonedDateTime(options.timeZone, { disambiguation: "compatible" })
      .toInstant()
      .toString({ smallestUnit: "minute" });
    messages.push({ tsUtc, sender, kind: media ? "media" : "text", text: media ? "" : text });
  }

  return { timeZone: options.timeZone, messages, systemLines };
}
