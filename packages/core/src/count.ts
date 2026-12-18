/**
 * A count and the word for what it counts: "1 result", "2 mistakes", "1,204 results",
 * "17.8 results". The word takes an "s" unless English reads the number, as shown, as one.
 * Every word counted so far is a regular plural.
 */
export function count(n: number, word: string, decimals = 0): string {
  const options = { maximumFractionDigits: decimals };
  const number = new Intl.NumberFormat("en-US", options).format(n);
  const one = new Intl.PluralRules("en-US", options).select(n) === "one";
  return `${number} ${one ? word : `${word}s`}`;
}
