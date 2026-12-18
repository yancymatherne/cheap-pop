/**
 * Orders text by code unit, the same on every machine: `localeCompare` follows the
 * machine's locale, so the published files' order could differ between machines.
 */
export const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
