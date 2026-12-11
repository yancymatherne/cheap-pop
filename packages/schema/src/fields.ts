/**
 * Building blocks shared by the file schemas.
 *
 * Every text field is bounded in length or shape. The schemas are the publish
 * whitelist, so a field that could hold arbitrary text would be a way for chat
 * content to leak into `data/`.
 */
import { z } from "zod";

/** Lowercase letters and digits in hyphen-separated words: `wordle`, `sleepy-otter`. */
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A player's permanent random ID, such as `p_7kq2xw`. */
export const playerId = z
  .string()
  .regex(/^p_[a-z0-9]{6,12}$/, "Expected a player ID like p_7kq2xw");

/** A game's permanent slug, such as `nyt-mini`. */
export const gameId = z.string().max(40).regex(slugPattern, "Expected a slug like nyt-mini");

/** A link-facing player slug, such as `sleepy-otter`. */
export const slug = z.string().max(40).regex(slugPattern, "Expected a slug like sleepy-otter");

/** A calendar date as `YYYY-MM-DD`. */
export const isoDate = z.iso.date();

/** A calendar year, as used in the yearly file names. */
export const year = z.int().min(2000).max(2200);

/** A count of things: a whole number, zero or more. */
export const count = z.int().min(0);

/**
 * Whether `value` is an IANA zone the runtime knows, named for a place (`Europe/London`)
 * or `UTC`. `Intl` also accepts abbreviations such as `EST`, which are not places, so a
 * name without a region is refused.
 */
function isIanaZone(value: string): boolean {
  if (value !== "UTC" && !value.includes("/")) return false;
  try {
    // Throws a RangeError for a zone the runtime does not know.
    return new Intl.DateTimeFormat("en", { timeZone: value }).resolvedOptions().timeZone.length > 0;
  } catch {
    return false;
  }
}

/** An IANA time zone name, such as `Europe/London`, or `UTC`. */
export const timeZone = z.string().max(64).refine(isIanaZone, "Expected an IANA time zone");
