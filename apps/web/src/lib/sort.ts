/** Best first (▼) or worst first (▲), whatever "best" means for the column. */
export type Direction = "best" | "worst";

export interface Sort<C extends string = string> {
  column: C;
  direction: Direction;
}

/** A new column starts best first; the same one again turns the order around. */
export function nextSort<C extends string>(sort: Sort<C>, column: C): Sort<C> {
  const turn = column === sort.column && sort.direction === "best";
  return { column, direction: turn ? "worst" : "best" };
}
