/**
 * The local store of raw messages: a SQLite file on the owner's laptop.
 *
 * It is an append-only union of every export ever imported. Messages are only added;
 * one that is missing from a newer export is never removed. Full, partial and
 * overlapping exports therefore all merge the same way.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { Temporal } from "@cheap-pop/core";
import type { ExportMessage, ExportRead } from "../export/read";
import { resolveStorePath } from "./path";

/** A stored message. */
export interface StoredMessage extends ExportMessage {
  id: number;
  /** How many times this exact message appears in the same minute. Usually 1. */
  occurrences: number;
  /** The first import that had it. */
  firstImportId: number;
  /** The latest import that had it. */
  lastImportId: number;
}

/** What one import did. */
export interface ImportSummary {
  importId: number;
  /** Messages in the export file. */
  read: number;
  /** Messages the store did not already have. */
  added: number;
  /** Messages the store had already. */
  alreadyStored: number;
}

/** A record of one imported file. */
export interface ImportRecord {
  id: number;
  file: string;
  timeZone: string;
  messageCount: number;
  addedCount: number;
  importedAt: string;
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS imports (
    id            INTEGER PRIMARY KEY,
    file          TEXT NOT NULL,
    date_order    TEXT NOT NULL,
    time_zone     TEXT NOT NULL,
    message_count INTEGER NOT NULL,
    added_count   INTEGER NOT NULL,
    imported_at   TEXT NOT NULL
  ) STRICT;

  CREATE TABLE IF NOT EXISTS messages (
    id              INTEGER PRIMARY KEY,
    ts_utc          TEXT NOT NULL,
    sender_raw      TEXT NOT NULL,
    kind            TEXT NOT NULL CHECK (kind IN ('text', 'media')),
    text            TEXT NOT NULL,
    occurrences     INTEGER NOT NULL DEFAULT 1,
    first_import_id INTEGER NOT NULL REFERENCES imports (id),
    last_import_id  INTEGER NOT NULL REFERENCES imports (id),
    UNIQUE (ts_utc, sender_raw, kind, text)
  ) STRICT;
`;

/** The raw message store. Open one with {@link openStore}. */
export class Store {
  readonly #db: DatabaseSync;

  /** @internal Use {@link openStore}. */
  constructor(db: DatabaseSync) {
    this.#db = db;
    db.exec("PRAGMA foreign_keys = ON;");
    db.exec(SCHEMA);
    // Stores made before December 2026 have a `player` column that was never filled.
    const columns = db.prepare("SELECT name FROM pragma_table_info('messages')").all();
    if (columns.some((column) => column["name"] === "player")) {
      db.exec("ALTER TABLE messages DROP COLUMN player;");
    }
  }

  /**
   * Merges one export into the store.
   *
   * A message is the same as a stored one when the minute, the sender and the text all
   * match, so importing a file twice adds nothing. Identical messages sent within one
   * minute are counted, and a later import keeps the larger count, so real repeats are
   * neither lost nor doubled.
   *
   * Everything happens in one transaction: an import either lands completely or not at all.
   *
   * @param file - The export's file name, recorded for reference.
   * @param importedAt - When the import happened; defaults to now.
   */
  importExport(
    file: string,
    read: ExportRead,
    importedAt: Temporal.Instant = Temporal.Now.instant(),
  ): ImportSummary {
    const counts = new Map<string, { message: ExportMessage; occurrences: number }>();
    for (const message of read.messages) {
      const key = JSON.stringify([message.tsUtc, message.sender, message.kind, message.text]);
      const entry = counts.get(key);
      if (entry) entry.occurrences += 1;
      else counts.set(key, { message, occurrences: 1 });
    }

    const insertImport = this.#db.prepare(
      `INSERT INTO imports (file, date_order, time_zone, message_count, added_count, imported_at)
       VALUES (?, ?, ?, ?, 0, ?)`,
    );
    const find = this.#db.prepare(
      "SELECT id, occurrences FROM messages WHERE ts_utc = ? AND sender_raw = ? AND kind = ? AND text = ?",
    );
    const insert = this.#db.prepare(
      `INSERT INTO messages (ts_utc, sender_raw, kind, text, occurrences, first_import_id, last_import_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    const touch = this.#db.prepare(
      "UPDATE messages SET occurrences = ?, last_import_id = ? WHERE id = ?",
    );
    const finish = this.#db.prepare("UPDATE imports SET added_count = ? WHERE id = ?");

    this.#db.exec("BEGIN");
    try {
      const importId = Number(
        insertImport.run(
          file,
          // Exports are read month first; the column predates that being fixed.
          "MDY",
          read.timeZone,
          read.messages.length,
          importedAt.toString({ fractionalSecondDigits: 3 }),
        ).lastInsertRowid,
      );

      let added = 0;
      for (const { message, occurrences } of counts.values()) {
        const existing = find.get(message.tsUtc, message.sender, message.kind, message.text);
        if (existing) {
          const stored = Number(existing["occurrences"]);
          added += Math.max(0, occurrences - stored);
          touch.run(Math.max(stored, occurrences), importId, Number(existing["id"]));
        } else {
          added += occurrences;
          insert.run(
            message.tsUtc,
            message.sender,
            message.kind,
            message.text,
            occurrences,
            importId,
            importId,
          );
        }
      }

      finish.run(added, importId);
      this.#db.exec("COMMIT");
      return {
        importId,
        read: read.messages.length,
        added,
        alreadyStored: read.messages.length - added,
      };
    } catch (error) {
      this.#db.exec("ROLLBACK");
      throw error;
    }
  }

  /** Every stored message, oldest first. */
  messages(): StoredMessage[] {
    const rows = this.#db
      .prepare(
        `SELECT id, ts_utc, sender_raw, kind, text, occurrences, first_import_id, last_import_id
         FROM messages ORDER BY ts_utc, id`,
      )
      .all();
    return rows.map((row) => ({
      id: Number(row["id"]),
      tsUtc: String(row["ts_utc"]),
      sender: String(row["sender_raw"]),
      kind: row["kind"] === "media" ? "media" : "text",
      text: String(row["text"]),
      occurrences: Number(row["occurrences"]),
      firstImportId: Number(row["first_import_id"]),
      lastImportId: Number(row["last_import_id"]),
    }));
  }

  /** Every import, oldest first. */
  imports(): ImportRecord[] {
    const rows = this.#db.prepare("SELECT * FROM imports ORDER BY id").all();
    return rows.map((row) => ({
      id: Number(row["id"]),
      file: String(row["file"]),
      timeZone: String(row["time_zone"]),
      messageCount: Number(row["message_count"]),
      addedCount: Number(row["added_count"]),
      importedAt: String(row["imported_at"]),
    }));
  }

  close(): void {
    this.#db.close();
  }
}

/**
 * Opens the raw message store, creating the file and its folder if needed.
 *
 * @param path - Where to keep it; defaults to `~/.cheap-pop/raw.sqlite` (see `resolveStorePath`).
 * @throws {StoreLocationError} If the path is inside a git repository.
 */
export function openStore(path?: string): Store {
  const resolved = resolveStorePath(path);
  mkdirSync(dirname(resolved), { recursive: true, mode: 0o700 });
  return new Store(new DatabaseSync(resolved));
}

/** A store that lives only in memory, for tests. */
export function openMemoryStore(): Store {
  return new Store(new DatabaseSync(":memory:"));
}
