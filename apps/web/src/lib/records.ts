import type { Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";
import { brokenRecords, recordHolders, records, type RecordHolders } from "@cheap-pop/stats";
import { oncePerLoad, siteFacts } from "./facts";
import { whole } from "./format";

/** Every record with a holder, in the order the records are listed. */
export const heldRecords = oncePerLoad(
  (results: readonly Result[], manifest: Pick<Manifest, "players" | "games">): RecordHolders[] =>
    recordHolders(siteFacts(results, manifest), records).filter(
      (record) => record.holders.length > 0,
    ),
);

/** The records taken from someone else, the most recently taken first. */
export const recentlyBroken = (
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
) => brokenRecords(heldRecords(results, manifest));

/** A record's value as the record shows it, or as a whole number. */
export const recordValue = (record: RecordHolders["record"], value: number): string =>
  record.format?.(value) ?? whole(value);
