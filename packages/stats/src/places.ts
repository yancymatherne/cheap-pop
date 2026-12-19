/**
 * Places values best first, ties sharing a place: 1, 2, 2, 4.
 *
 * @returns Each value's place, in the order the values were given.
 */
export function placesOf(
  values: readonly number[],
  better: "higher" | "lower" = "higher",
): number[] {
  const sign = better === "higher" ? 1 : -1;
  return values.map((value) => 1 + values.filter((other) => sign * other > sign * value).length);
}
