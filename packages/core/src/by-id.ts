/** A list keyed by each item's ID, for looking items up: players, games, badges. */
export const byId = <T extends { id: string }>(items: readonly T[]): Map<string, T> =>
  new Map(items.map((item) => [item.id, item]));
