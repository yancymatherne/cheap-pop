/**
 * The records engine: who has held each record, oldest first. Entries are walked in date
 * order; one that beats the record makes its player the holder, so new data only adds
 * holders or raises the latest one's value, and never changes who held it before.
 */
import {
  compareText,
  type Entry,
  type Facts,
  type IsoDate,
  type PlayerId,
  type RecordDef,
} from "@cheap-pop/core";

/** A player holding a record: their best entry while they held it. */
export interface Holder extends Entry {
  /** When they took the record. `date` is when they last raised it. */
  since: IsoDate;
  /**
   * Who set the same value on the same day, and so share the record: by player ID, and only
   * while it stands at that value. Matching it on a later day is not enough.
   */
  tiedWith?: PlayerId[];
}

/** A record and everyone who has held it, oldest first; the last is the holder now. */
export interface RecordHolders {
  record: RecordDef;
  holders: Holder[];
}

/** A record taken from another player. */
export interface BrokenRecord {
  record: RecordDef;
  holder: Holder;
  previous: Holder;
}

/**
 * Each record's holders. A player who beats their own record raises it and stays one
 * holder; it is broken only when another player beats it. On one day the best entry goes
 * first, so a lesser entry the same day never holds the record even for a moment, and an equal
 * one the same day shares it. A record with no entries has no holders.
 *
 * @throws If two records share an ID.
 */
export function recordHolders(facts: Facts, records: readonly RecordDef[]): RecordHolders[] {
  const ids = new Set<string>();
  return records.map((record) => {
    if (ids.has(record.id)) throw new Error(`Two records have the ID "${record.id}".`);
    ids.add(record.id);
    const sign = record.better === "higher" ? 1 : -1;
    const entries = record
      .candidates(facts)
      .toSorted(
        (a, b) =>
          compareText(a.date, b.date) ||
          sign * (b.value - a.value) ||
          compareText(a.player, b.player),
      );
    const holders: Holder[] = [];
    for (const entry of entries) {
      const current = holders.at(-1);
      if (current && sign * (entry.value - current.value) <= 0) {
        const tied =
          entry.value === current.value &&
          entry.date === current.date &&
          entry.player !== current.player &&
          !current.tiedWith?.includes(entry.player);
        if (tied) {
          holders[holders.length - 1] = {
            ...current,
            tiedWith: [...(current.tiedWith ?? []), entry.player],
          };
        }
        continue;
      }
      if (current?.player === entry.player)
        holders[holders.length - 1] = { ...entry, since: current.since };
      else holders.push({ ...entry, since: entry.date });
    }
    return { record, holders };
  });
}

/** The records whose holder took them from someone else, the most recently taken first. */
export function brokenRecords(all: readonly RecordHolders[]): BrokenRecord[] {
  return all
    .flatMap(({ record, holders }) => {
      const [previous, holder] = holders.slice(-2);
      return holders.length > 1 && previous && holder ? [{ record, holder, previous }] : [];
    })
    .toSorted(
      (a, b) =>
        compareText(b.holder.since, a.holder.since) || compareText(a.record.id, b.record.id),
    );
}
