import { count, type Player } from "@cheap-pop/core";
import type { Period } from "@cheap-pop/stats";
import { cn } from "cn";
import Link from "next/link";
import { CATEGORIES, change, type BoardRow, type Category } from "@/lib/boards";
import { playerHref } from "@/lib/players";
import type { Sort } from "@/lib/sort";
import { Avatar } from "../avatar";
import { PlayerName } from "../player-name";
import { SortHeader } from "../sort-header";

const LAST = { day: "the day before", week: "last week", month: "last month", all: "" };

interface Board {
  /** In the order shown. */
  rows: readonly BoardRow[];
  placed: ReadonlyMap<string, number>;
  /** The period before's rows and places, for each player's move; none for all time. */
  before: { rows: ReadonlyMap<string, BoardRow>; placed: ReadonlyMap<string, number> } | undefined;
  category: Category;
  sort: Sort;
  onSort: (column: string) => void;
  players: ReadonlyMap<string, Player>;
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
function BoardCards({ rows, placed, before, category, players, period }: Board) {
  return (
    <ol className="divide-y rounded-2xl border bg-card sm:hidden">
      {rows.map((row) => {
        const player = players.get(row.player);
        const moved = change(category, row, before?.rows.get(row.player));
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
                {moved && <Delta up={moved.up} by={moved.by} period={period} />}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Every category in a column, each sorting on click. */
function BoardTable({ rows, placed, before, category, sort, onSort, players, period }: Board) {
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
      {before && <Move now={place} before={before.placed.get(player)} period={period} />}
    </span>
  );
}

/**
 * A player's move in place since the period before: ▲2 up, ▼1 down; nothing shown if they
 * held their place or did not play then.
 */
function Move({
  now,
  before,
  period,
}: {
  now: number;
  before: number | undefined;
  period: Period;
}) {
  if (before === undefined) return null;
  if (before === now) return <span className="sr-only">, same as {LAST[period]}</span>;
  return <Delta up={before > now} by={String(Math.abs(before - now))} period={period} />;
}

/**
 * ▲ or ▼ and how far, read out as "up 2 from last week". Blue up, orange down, never red and
 * green (ADR-001): the arrow carries the meaning.
 */
function Delta({ up, by, period }: { up: boolean; by: string; period: Period }) {
  return (
    <span className={cn("text-xs", up ? "text-up" : "text-down")}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      <span className="sr-only">{up ? " up " : " down "}</span>
      {by}
      <span className="sr-only"> from {LAST[period]}</span>
    </span>
  );
}
