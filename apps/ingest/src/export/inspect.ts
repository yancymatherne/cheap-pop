/**
 * Summarizes an export without revealing what is in it.
 *
 * It exists to check the reader against a real export. A real export is full of names,
 * numbers and private conversation, so the summary holds only counts, timestamps and
 * masked shapes: every letter becomes `a` and every digit `9`. It is safe to paste
 * into an issue or a pull request.
 */
import { games } from "@cheap-pop/games";
import { findShares } from "../parse/shares";
import {
  ExportFormatError,
  readExport,
  type DateOrder,
  type ExportMessage,
  type ReadOptions,
} from "./read";

/** Replaces letters with `a`, digits with `9` and emoji with `□`; keeps punctuation and spaces. */
export function mask(text: string): string {
  return text
    .replace(/\p{L}/gu, "a")
    .replace(/\p{N}/gu, "9")
    .replace(/[\p{Extended_Pictographic}\p{So}\p{Sk}\p{M}\p{Co}\p{Cs}]/gu, "□")
    .replace(/[\p{Cf}]/gu, "·");
}

/** What a sender looks like, without saying who they are. */
export interface SenderSummary {
  /** `name` for a saved contact, `number` for a phone number. */
  kind: "name" | "number";
  /** The sender with letters and digits masked. */
  shape: string;
  messages: number;
  media: number;
}

/** A content-free description of one export. */
export interface ExportSummary {
  lines: number;
  dateOrder: DateOrder;
  timeZone: string;
  firstTsUtc: string;
  lastTsUtc: string;
  messages: number;
  text: number;
  media: number;
  systemLines: number;
  multiLine: number;
  senders: SenderSummary[];
  /** Messages whose time is earlier than the message before them. Should be 0. */
  outOfOrder: number;
  /** Masked lines that start like a timestamp but were not read as one. Should be empty. */
  unreadTimestamps: string[];
  /** Masked short messages that may be attachment placeholders the reader missed. Should be empty. */
  possibleMedia: string[];
  /** Masked senders that look wrong: very long, or with only a message or two. Worth a look. */
  oddSenders: string[];
  /** How many messages contain each well-known share marker. A sign the text came through intact. */
  shareMarkers: Record<string, number>;
  /**
   * Mentions of other people inside message text, which carry a contact name or a phone
   * number. Counted from the raw file, by the form they take, with masked examples.
   */
  mentions: { wrapped: number; digits: number; other: number; shapes: string[] };
  /** What each registered game read from the messages. Counts only. */
  games: GameSummary[];
}

/** What one game read from an export. */
export interface GameSummary {
  id: string;
  shares: number;
  perfect: number;
  botch: number;
  /** Lowest and highest points, or `null` when there are no shares. */
  points: [number, number] | null;
}

function summarizeGames(messages: ExportMessage[]): GameSummary[] {
  const found = messages.filter((m) => m.kind === "text").flatMap((m) => findShares(m.text));
  return games.map((game) => {
    const mine = found.filter((f) => f.game.id === game.id);
    const points = mine.map((f) => f.points);
    return {
      id: game.id,
      shares: mine.length,
      perfect: mine.filter((f) => f.share.perfect).length,
      botch: mine.filter((f) => f.botch).length,
      points: points.length > 0 ? [Math.min(...points), Math.max(...points)] : null,
    };
  });
}

const TIMESTAMP_LIKE = /^[^\p{L}\p{N}]{0,3}\d{1,4}[./-]\d{1,2}[./-]\d{1,4}\D/u;
const SHARE_MARKERS: Record<string, RegExp> = {
  "/ 1,000": /\/ 1,000/,
  "Puzzle #": /Puzzle #\d/,
  "emoji squares": /[🟩🟨🟦🟪⬛⬜]{3}/u,
  "emoji circles": /[🟢🟡🔴⚪]{3}/u,
};
const SAMPLE_LIMIT = 10;

// "@" then a name or number wrapped in invisible isolate marks, the form WhatsApp writes.
const MENTION_WRAPPED = /@[\u2068\u2066\u2067\u202A-\u202E][^\u2069\u202C\n]{1,60}[\u2069\u202C]/gu;
// "@" then a bare phone number.
const MENTION_DIGITS = /@\+?\d{7,15}\b/g;
// Any other "@word" that is not part of an email address or a URL.
const MENTION_OTHER = /(?<![\p{L}\p{N}._/@-])@[\p{L}][\p{L}\p{N}._-]{1,30}/gu;

const sample = (values: string[]) => [...new Set(values)].slice(0, SAMPLE_LIMIT);

const bullets = (items: string[]) =>
  items.length === 0 ? ["  (none)"] : items.map((item) => `  ${item}`);

/**
 * Reads an export and describes it without any of its content.
 *
 * @throws {ExportFormatError} If the export cannot be read at all.
 */
export function summarizeExport(content: string, options: ReadOptions): ExportSummary {
  const read = readExport(content, options);
  const rawLines = content.split(/\r\n|\n|\r/);

  const senders = new Map<string, SenderSummary>();
  for (const message of read.messages) {
    const entry = senders.get(message.sender) ?? {
      kind: /^[+\d][\d\s().‑-]{5,}$/.test(message.sender) ? "number" : "name",
      shape: mask(message.sender),
      messages: 0,
      media: 0,
    };
    entry.messages += 1;
    if (message.kind === "media") entry.media += 1;
    senders.set(message.sender, entry);
  }

  // A line that starts like a timestamp should read as a message on its own. One that
  // does not is a layout the reader does not know.
  const unread = rawLines.filter((line) => {
    if (!TIMESTAMP_LIKE.test(line)) return false;
    try {
      readExport(line, { ...options, dateOrder: read.dateOrder });
      return false;
    } catch (error) {
      if (error instanceof ExportFormatError) return true;
      throw error;
    }
  });

  const possibleMedia = read.messages
    .filter((m) => m.kind === "text" && !m.text.includes("\n") && m.text.length <= 60)
    .filter(
      (m) =>
        /omitted|attached|\.(?:jpe?g|png|webp|mp4|opus|pdf)\b/i.test(m.text) ||
        /^<.*>$/.test(m.text),
    )
    .map((m) => mask(m.text));

  const wrapped = content.match(MENTION_WRAPPED) ?? [];
  const digits = content.match(MENTION_DIGITS) ?? [];
  const other = content.replace(MENTION_WRAPPED, "").match(MENTION_OTHER) ?? [];

  const list = [...senders.values()].toSorted((a, b) => b.messages - a.messages);

  return {
    lines: rawLines.length,
    dateOrder: read.dateOrder,
    timeZone: read.timeZone,
    firstTsUtc: read.messages[0]?.tsUtc ?? "",
    lastTsUtc: read.messages.at(-1)?.tsUtc ?? "",
    messages: read.messages.length,
    text: read.messages.filter((m) => m.kind === "text").length,
    media: read.messages.filter((m) => m.kind === "media").length,
    systemLines: read.systemLines,
    multiLine: read.messages.filter((m) => m.text.includes("\n")).length,
    senders: list,
    outOfOrder: read.messages.filter(
      (m, i) => i > 0 && m.tsUtc < (read.messages[i - 1]?.tsUtc ?? ""),
    ).length,
    unreadTimestamps: sample(unread.map((line) => mask(line).slice(0, 80))),
    possibleMedia: sample(possibleMedia),
    oddSenders: sample(
      list
        .filter((s) => s.shape.length > 30 || s.messages <= 2)
        .map((s) => `${s.shape} (${s.messages})`),
    ),
    shareMarkers: Object.fromEntries(
      Object.entries(SHARE_MARKERS).map(([name, pattern]) => [
        name,
        read.messages.filter((m) => pattern.test(m.text)).length,
      ]),
    ),
    mentions: {
      wrapped: wrapped.length,
      digits: digits.length,
      other: other.length,
      shapes: sample([...wrapped, ...digits, ...other].map(mask)),
    },
    games: summarizeGames(read.messages),
  };
}

/** Lays a summary out as plain text. */
export function formatSummary(summary: ExportSummary): string {
  return [
    "Export summary (no message text or names; letters shown as a, digits as 9)",
    "",
    `Lines in file      ${summary.lines}`,
    `Date order         ${summary.dateOrder}`,
    `Time zone used     ${summary.timeZone}`,
    `First message      ${summary.firstTsUtc}`,
    `Last message       ${summary.lastTsUtc}`,
    "",
    `Messages           ${summary.messages}`,
    `  text             ${summary.text}  (${summary.multiLine} with more than one line)`,
    `  attachments      ${summary.media}`,
    `WhatsApp notices   ${summary.systemLines}`,
    `Out of order       ${summary.outOfOrder}  (should be 0)`,
    "",
    `Senders            ${summary.senders.length}`,
    ...summary.senders.map(
      (s, i) =>
        `  ${String(i + 1).padStart(2)}. ${s.kind.padEnd(6)} ${s.shape.padEnd(24)} ${s.messages} messages, ${s.media} attachments`,
    ),
    "",
    "Senders worth a look (very long, or only one or two messages):",
    ...bullets(summary.oddSenders),
    "",
    "Lines that start like a timestamp but were not read as one (should be none):",
    ...bullets(summary.unreadTimestamps),
    "",
    "Short messages that may be attachments the reader missed (should be none):",
    ...bullets(summary.possibleMedia),
    "",
    "Messages containing well-known share markers:",
    ...Object.entries(summary.shareMarkers).map(([name, count]) => `  ${name.padEnd(16)} ${count}`),
    "",
    "Mentions of people inside messages (these carry names or numbers):",
    `  wrapped in invisible marks  ${summary.mentions.wrapped}`,
    `  @ then a bare number        ${summary.mentions.digits}`,
    `  other @word                 ${summary.mentions.other}`,
    "  shapes (· is an invisible mark):",
    ...bullets(summary.mentions.shapes).map((line) => `  ${line}`),
    "",
    "Shares read by each game:",
    ...bullets(
      summary.games.map(
        (g) =>
          `${g.id.padEnd(16)} ${g.shares} shares, ${g.perfect} perfect, ${g.botch} botch` +
          (g.points ? `, points ${g.points[0]} to ${g.points[1]}` : ""),
      ),
    ),
  ].join("\n");
}
