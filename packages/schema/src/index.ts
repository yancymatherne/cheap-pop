/**
 * The contract for everything published in `data/`.
 *
 * Every object schema is strict: a field that is not listed here fails validation. That
 * makes these schemas the publish whitelist. Ingest validates before writing, and the
 * site validates what it fetches.
 */
export { SCHEMA_VERSION } from "./version";
export {
  playerId as playerIdSchema,
  slug as slugSchema,
  timeZone as timeZoneSchema,
} from "./fields";
export { chatDaySchema, chatStatsFileSchema, type ChatStatsFile } from "./chat-stats";
export { gameSchema, manifestSchema, playerSchema, type Manifest } from "./manifest";
export {
  MANIFEST_FILE,
  chatStatsFileName,
  gameResultsFileName,
  parseDataFileName,
  schemaForFile,
} from "./files";
export {
  gameResultsFileSchema,
  metaSchema,
  resultSchema,
  roundSchema,
  type GameResultsFile,
} from "./results";
