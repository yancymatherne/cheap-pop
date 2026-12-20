import type { Facts } from "@cheap-pop/core";
import { recordHolders, records, type RecordHolders } from "@cheap-pop/stats";
import { whole } from "./format";

/** Every record with a holder, in the order the records are listed. */
export const heldRecords = (facts: Facts): RecordHolders[] =>
  recordHolders(facts, records).filter((record) => record.holders.length > 0);

/** A record's value as the record shows it, or as a whole number. */
export const recordValue = (record: RecordHolders["record"], value: number): string =>
  record.format?.(value) ?? whole(value);
