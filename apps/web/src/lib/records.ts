import type { Facts } from "@cheap-pop/core";
import type { GameDef } from "@cheap-pop/games";
import { recordHolders, records, recordsIn, type RecordHolders } from "@cheap-pop/stats";
import { whole } from "./format";

/** Every record with a holder, in the order the records are listed. */
export const heldRecords = (facts: Facts): RecordHolders[] =>
  recordHolders(facts, records).filter((record) => record.holders.length > 0);

/** Every record held within `game`, worked out on its results alone. */
export const heldRecordsIn = (facts: Facts, game: GameDef): RecordHolders[] =>
  recordHolders(
    { ...facts, results: facts.results.filter((result) => result.game === game.id) },
    recordsIn(game),
  ).filter((record) => record.holders.length > 0);

/** A record's value as the record shows it, or as a whole number. */
export const recordValue = (record: RecordHolders["record"], value: number): string =>
  record.format?.(value) ?? whole(value);
