/**
 * The one key with the highest count, at least `minimum`, or nothing on a tie at the top: who
 * talked most in a week, who beat you most in a month.
 */
export function clearLeader<K>(counts: Iterable<readonly [K, number]>, minimum = 1): K | undefined {
  const [first, second] = [...counts].toSorted(([, a], [, b]) => b - a);
  return first && first[1] >= minimum && (!second || first[1] > second[1]) ? first[0] : undefined;
}
