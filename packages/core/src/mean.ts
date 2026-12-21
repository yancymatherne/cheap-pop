/**
 * The mean of some numbers, or of a number taken from each of some items: undefined for none,
 * so "no values" never reads as an average of 0.
 */
export function mean(values: readonly number[]): number | undefined;
export function mean<T>(items: readonly T[], value: (item: T) => number): number | undefined;
export function mean<T>(items: readonly T[], value?: (item: T) => number): number | undefined {
  if (items.length === 0) return undefined;
  let total = 0;
  for (const item of items) {
    total += value ? value(item) : Number(item);
  }
  return total / items.length;
}
