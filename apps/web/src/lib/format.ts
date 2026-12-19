/** How numbers read on the site: one formatter per rule, so every screen reads the same. */

/** A whole number with thousands separators: "1,276". */
export const whole = (value: number) => Math.round(value).toLocaleString("en-US");

/** Always one decimal: "68.8", "70.0". The Puzzler Rating reads this way. */
export const oneDecimal = (value: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** At most one decimal, none when it is whole: "17.8", "18", a head-to-head's "2.5". */
export const atMostOneDecimal = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/**
 * A share as a whole percent: 0.875 reads "88%". Only exactly none or all reads "0%" or
 * "100%": 0.996 reads "99%", so a solve rate with fails never shows as 100%.
 */
export const percent = (share: number) =>
  (share > 0 && share < 1 ? Math.min(Math.max(share, 0.01), 0.99) : share).toLocaleString("en-US", {
    style: "percent",
    maximumFractionDigits: 0,
  });

/** A formatter that reads a missing value as "–". */
export const orDash =
  (format: (value: number) => string) =>
  (value: number | undefined): string =>
    value === undefined ? "–" : format(value);
