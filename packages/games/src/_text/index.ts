/** Shared text helpers for parsers. */
export { SHARE_DATE_PATTERN, findShareDate, parseShareDate, toShareDate } from "./dates";
export type { FoundDate, ShareDate } from "./dates";
export { canonicalEmoji, sameEmoji, splitEmoji, standardContrast } from "./emoji";
export { decodeKeycaps, keycapNumber } from "./keycaps";
export { normalizeText, stripVariationSelectors } from "./normalize";
