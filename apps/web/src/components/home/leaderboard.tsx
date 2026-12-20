import { count } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";
import { cn } from "cn";
import Link from "next/link";
import { CATEGORIES, deltaSince, type BoardRow, type Category } from "@/lib/boards";
import { playerHref } from "@/lib/players";
import type { Sort } from "@/lib/sort";
import { Avatar } from "../avatar";
import { PlayerName } from "../player-name";
import { Delta } from "../delta";
import { SortHeader } from "../sort-header";
import { useReadySiteData } from "@/lib/site-data";

interface Board {
  /** In the order shown. */
  rows: readonly BoardRow[];
  placed: ReadonlyMap<string, number>;
  /** The period before's rows and places, for each player's move; none for all time. */
  before: { rows: ReadonlyMap<string, BoardRow>; placed: ReadonlyMap<string, number> } | undefined;
  category: Category;
  sort: Sort;
  onSort: (column: string) => void;
  period: Period;
}

/** The leaderboard: a card per player on phones, as in the Home mockup, and a table above. */
export function Leaderboard(board: Board) {
  return (
    <>
      <BoardCards {...board} />
      <BoardTable {...board} />
    </>
  );
}

/** Place and move, avatar, name and results, and the category's value with its change. */
function BoardCards({ rows, placed, before, category, period }: Board) {
  const { players } = useReadySiteData();
  return (
    <ol className="divide-y rounded-2xl border bg-card sm:hidden">
      {rows.map((row) => {
        const player = players.get(row.player);
        return (
          <li key={row.player} className="flex items-center gap-3 px-3 py-3">
            <Place player={row.player} placed={placed} before={before} period={period} large />
            {player ? (
              <Link
                href={playerHref(player)}
                className="flex min-w-0 flex-1 items-center gap-3 underline-offset-2 hover:underline"
              >
                <Avatar player={player} size={40} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{player.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {count(row.played, "result")}
                  </span>
                </span>
              </Link>
            ) : (
              <span className="flex-1 text-muted-foreground">Unknown</span>
            )}
            <span className="flex shrink-0 flex-col items-end">
              <span className="font-heading text-lg leading-6 font-bold tabular-nums">
                {category.format(category.of(row))}
                <span className="sr-only"> {category.column}</span>
              </span>
              {/* Kept when empty, so every value sits on its name's line. */}
              <span className="h-4 text-xs">
                <Delta
                  delta={deltaSince(category, row, before?.rows.get(row.player))}
                  format={category.format}
                  period={period}
                />
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Every category in a column, each sorting on click. */
function BoardTable({ rows, placed, before, category, sort, onSort, period }: Board) {
  const { players } = useReadySiteData();
  return (
    <table className="hidden w-full text-sm sm:table">
      <thead className="text-left text-muted-foreground">
        <tr className="border-b">
          <th scope="col" className="py-2 pr-2 font-normal">
            #
          </th>
          <th scope="col" className="w-full py-2 font-normal">
            Player
          </th>
          {CATEGORIES.map((option) => (
            <SortHeader
              key={option.id}
              column={option.id}
              name={option.column}
              sort={sort}
              onSort={onSort}
              className="pl-3"
            />
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.player} className="border-b last:border-0">
            <td className="py-2 pr-2">
              <Place player={row.player} placed={placed} before={before} period={period} />
            </td>
            <td className="w-full max-w-0 py-2 font-medium">
              <PlayerName player={players.get(row.player)} />
            </td>
            {CATEGORIES.map((option) => (
              <td
                key={option.id}
                className={cn(
                  "py-2 pl-3 text-right tabular-nums",
                  option.id === category.id && "font-semibold",
                )}
              >
                {option.format(option.of(row))}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * A player's place, first in gold, with their move centred beside it. On a card (`large`) it
 * is the row's biggest number.
 */
function Place({
  player,
  placed,
  before,
  period,
  large = false,
}: Pick<Board, "placed" | "before" | "period"> & { player: string; large?: boolean }) {
  const place = placed.get(player) ?? 0;
  const was = before?.placed.get(player);
  return (
    <span className={cn("flex items-center gap-1 whitespace-nowrap", large && "w-12 shrink-0")}>
      <span
        className={cn(
          "font-heading font-bold tabular-nums",
          large ? "text-2xl" : "text-base",
          place === 1 ? "text-gold" : "text-muted-foreground",
        )}
      >
        {place}
      </span>
      {/* A lower place is better, so going from 3rd to 1st is up 2. */}
      <Delta delta={was === undefined ? undefined : was - place} format={String} period={period} />
    </span>
  );
}
