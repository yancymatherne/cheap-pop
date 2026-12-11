/**
 * Patterns for personal details that must never reach the repo or the site.
 *
 * @see docs/research/02-data-pipeline-and-privacy.md
 */

/** `@` then a name or number wrapped in invisible direction marks: how WhatsApp writes a mention. */
export const MENTION_WRAPPED =
  /@[\u2068\u2066\u2067\u202A-\u202E][^\u2069\u202C\n]{1,60}[\u2069\u202C]/gu;
/** `@` then a bare phone number. */
export const MENTION_DIGITS = /@\+?\d{7,15}\b/g;
/** Any other `@word` that is not part of an email address or a URL. */
export const MENTION_OTHER = /(?<![\p{L}\p{N}._/@-])@[\p{L}][\p{L}\p{N}._-]{1,30}/gu;

/** One kind of leak the scan looks for. */
export interface LeakRule {
  id: string;
  description: string;
  pattern: RegExp;
  /** Return false to let a match through, such as a number reserved for fiction. */
  allow?: (match: string) => boolean;
}

/**
 * Numbers that cannot be real, which tests and fixtures may use: US 555-0100 to
 * 555-0199 with or without an area code (`+1 555 0101`), anything in the unassigned US
 * area code 555, and UK mobile 07700 900000 to 900999.
 */
export function isFictionalNumber(text: string): boolean {
  const digits = text.replace(/\D/g, "");
  return (
    /^1?(?:\d{3})?55501\d{2}$/.test(digits) ||
    /^1?555\d{7}$/.test(digits) ||
    /^(?:44|0)7700900\d{3}$/.test(digits)
  );
}

/**
 * A run of digits and separators long enough to be a phone number, and not a date or a
 * row of scores. Scores in a row, as MapTap shares them (`97 93 100 96 95`), are groups
 * of up to three digits with no leading zero; a phone number has a longer group, a
 * leading zero or a `+`.
 */
function looksLikePhone(match: string): boolean {
  const digits = match.replace(/\D/g, "").length;
  const text = match.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return false;
  if (/^[1-9]\d{0,2}(?: (?:0|[1-9]\d{0,2}))+$/.test(text)) return false;
  return match.trimStart().startsWith("+") ? digits >= 7 : digits >= 10;
}

/** The scan's pattern rules. They need nothing private, so CI runs them too. */
export const PATTERN_RULES: LeakRule[] = [
  {
    id: "phone-number",
    description: "phone-number-like digits",
    // Separators: spaces of any kind (no-break and narrow ones too), brackets, dots,
    // slashes and every dash. The text is NFKC-normalized first (see `scanText`).
    pattern: /(?<![\w.,])\+?\(?\d[\d\s()./\u2010-\u2015-]{5,}\d(?![\w,])/g,
    allow: (match) => !looksLikePhone(match) || isFictionalNumber(match),
  },
  {
    id: "mention",
    description: "a WhatsApp mention, which carries a name or number",
    pattern: new RegExp(`${MENTION_WRAPPED.source}|${MENTION_DIGITS.source}`, "gu"),
  },
  {
    id: "hash",
    description: "a long hex string, which may be a hashed identifier",
    pattern: /(?<![\p{L}\p{N}])[0-9a-f]{32,}(?![\p{L}\p{N}])/giu,
  },
];

/**
 * Builds a rule matching one private name as a whole word, ignoring case and how its
 * words are joined: `Mel Jones`, `mel-jones`, `Mel.Jones` and `mel_jones` all match.
 * The name is NFKC-normalized like the text it is matched against, so a decomposed
 * `José` matches a composed one.
 */
export function nameRule(name: string): LeakRule {
  const words = name
    .normalize("NFKC")
    .split(/[\s._-]+/)
    .filter((word) => word !== "")
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`));
  return {
    id: "private-name",
    description: "a name or number from aliases.yaml or the message store",
    pattern: new RegExp(
      String.raw`(?<![\p{L}\p{N}])${words.join(String.raw`[\s._-]+`)}(?![\p{L}\p{N}])`,
      "giu",
    ),
  };
}
