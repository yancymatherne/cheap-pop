"use client";

import { useState, type KeyboardEvent } from "react";
import { Temporal, type IsoDate } from "@cheap-pop/core";
import { formatDay } from "@/lib/games";
import { playerStyle } from "@/lib/player-color";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

/**
 * Steps of one hue, from none to most (research/05): the player's color mixed into the page,
 * then darker in light mode; in dark mode the ramp runs up to brighter instead.
 */
const LEVELS = [
  "bg-muted",
  "bg-[color-mix(in_oklab,var(--player)_25%,var(--background))] dark:bg-[color-mix(in_oklab,var(--player)_35%,var(--background))]",
  "bg-[color-mix(in_oklab,var(--player)_55%,var(--background))] dark:bg-[color-mix(in_oklab,var(--player)_65%,var(--background))]",
  "bg-(--player)",
  "bg-[color-mix(in_oklab,var(--player)_65%,black)] dark:bg-[color-mix(in_oklab,var(--player)_55%,white)]",
];

const WEEKDAYS = 7;
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
// Arrow keys move a day up or down, a week left or right.
const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };

/**
 * A value per day as a grid: a row per weekday from Monday, a column per week, ending with
 * `end`'s week. Each day
 * says its value in a tooltip and to screen readers; the grid is one tab stop, and arrow keys
 * move between days.
 */
export function CalendarHeatmap({
  values,
  end,
  color,
  label,
  describe,
  weeks = 15,
}: {
  values: ReadonlyMap<IsoDate, number>;
  end: IsoDate;
  /** The hue of the ramp: a player's color. */
  color: string;
  /** The grid's name for screen readers. */
  label: string;
  /** What one day's value means, as "10 results". */
  describe: (value: number) => string;
  weeks?: number;
}) {
  const last = Temporal.PlainDate.from(end);
  const first = last.subtract({ days: last.dayOfWeek - 1, weeks: weeks - 1 });
  const max = Math.max(
    1,
    ...[...values].filter(([date]) => date >= first.toString()).map(([, value]) => value),
  );
  const [focused, setFocused] = useState(end);

  const move = (event: KeyboardEvent) => {
    const step = MOVES[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = Temporal.PlainDate.from(focused).add({ days: step }).toString();
    if (next < first.toString() || next > end) return;
    setFocused(next);
    event.currentTarget
      .closest("table")
      ?.querySelector<HTMLElement>(`[data-date="${next}"]`)
      ?.focus();
  };

  return (
    <div className="player" style={playerStyle(color)}>
      <TooltipProvider>
        <table
          aria-label={label}
          className="w-full table-fixed border-separate border-spacing-[3px]"
        >
          {/* A month's name over its first week, so the columns read as weeks. Each day's own
              label has its date, so screen readers skip these. */}
          <thead aria-hidden="true" className="text-[10px] text-muted-foreground">
            <tr>
              <td aria-hidden="true" className="w-4" />
              {Array.from({ length: weeks }, (_, week) => {
                // Over the week that holds a month's 1st, by the week's Sunday.
                const sunday = first.add({ weeks: week, days: WEEKDAYS - 1 });
                return (
                  <td key={week} className="overflow-visible p-0 whitespace-nowrap">
                    {sunday.day <= WEEKDAYS && sunday.toLocaleString("en-US", { month: "short" })}
                  </td>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: WEEKDAYS }, (_, weekday) => (
              <tr key={weekday}>
                {/* Each weekday's initial, so the rows read as days. */}
                <th
                  scope="row"
                  className="p-0 pr-1 text-left text-[10px] font-normal text-muted-foreground"
                >
                  <span aria-hidden="true">{DAY_LETTERS[weekday]}</span>
                  <span className="sr-only">{DAY_NAMES[weekday]}</span>
                </th>
                {Array.from({ length: weeks }, (__, week) => {
                  const date = first.add({ weeks: week, days: weekday }).toString();
                  // Days after the last are left blank.
                  if (date > end) return <td key={date} aria-hidden="true" />;
                  const value = values.get(date);
                  const text = `${formatDay(date)}: ${describe(value ?? 0)}`;
                  return (
                    <td key={date} className="p-0">
                      <Tooltip>
                        <TooltipTrigger
                          data-date={date}
                          tabIndex={date === focused ? 0 : -1}
                          aria-label={text}
                          onFocus={() => setFocused(date)}
                          onKeyDown={move}
                          className={`block h-4 w-full rounded-[3px] outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring ${LEVELS[value ? Math.ceil((4 * value) / max) : 0]}`}
                        />
                        <TooltipContent>{text}</TooltipContent>
                      </Tooltip>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </TooltipProvider>
      <div
        aria-hidden="true"
        className="mt-2 flex items-center justify-end gap-[3px] text-[11px] text-muted-foreground"
      >
        Less
        {LEVELS.map((level) => (
          <span key={level} className={`size-2.5 rounded-[2px] ${level}`} />
        ))}
        More
      </div>
    </div>
  );
}
