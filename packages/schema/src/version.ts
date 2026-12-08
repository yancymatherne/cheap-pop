/**
 * Version of the published data format.
 *
 * Every file in `data/` carries it as `schemaVersion`. Raise it whenever a change would
 * make older site code misread newer data (a field removed, renamed or given a new
 * meaning), so a stale page fails loudly instead of showing wrong numbers.
 */
export const SCHEMA_VERSION = 1;
