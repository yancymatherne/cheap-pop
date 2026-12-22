/** Values as a list in a sentence: "7, 30, 100 and 200", "1 and 5", "3". */
export function listed(values: readonly (string | number)[]): string {
  const words = values.map(String);
  const last = words.pop();
  if (last === undefined) return "";
  return words.length === 0 ? last : `${words.join(", ")} and ${last}`;
}
