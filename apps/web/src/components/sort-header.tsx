import { cn } from "cn";
import type { Sort } from "@/lib/sort";

/**
 * A column heading that sorts on click: ▼ best first, ▲ worst first, `aria-sort` for screen
 * readers. `className` places the heading, such as hiding it on a narrow screen.
 */
export function SortHeader<C extends string>({
  column,
  name,
  sort,
  onSort,
  className,
}: {
  column: C;
  name: string;
  sort: Sort<C>;
  onSort: (column: C) => void;
  className?: string;
}) {
  const on = column === sort.column;
  return (
    <th
      scope="col"
      aria-sort={on ? (sort.direction === "best" ? "descending" : "ascending") : undefined}
      className={cn("py-2 text-right font-normal", className)}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex items-center gap-0.5 whitespace-nowrap hover:text-foreground",
          on && "font-semibold text-foreground",
        )}
      >
        {name}
        {on && <span aria-hidden="true">{sort.direction === "best" ? "▼" : "▲"}</span>}
      </button>
    </th>
  );
}
