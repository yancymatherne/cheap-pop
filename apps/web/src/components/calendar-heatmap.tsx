"use client";

import { useState, type KeyboardEvent } from "react";
import { Temporal, type IsoDate } from "@cheap-pop/core";
import { formatDay } from "@/lib/games";
import { GROUP_STYLE, playerStyle } from "@/lib/player-color";
import { WEEKDAYS } from "@cheap-pop/stats";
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

// Arrow keys move a day up or down, a week left or right.
const MOVES: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };

/** A value's step on the ramp, from 0 for none to 4 for `max`. */
/**
 * A day's step on the ramp: 0 for no value, then 1 to 4 from the span's least to its most, so
 * values that sit close together, such as average points, still spread across it.
 */
const levelOf = (value: number | undefined, least: number, most: number) =>
  value === undefined
    ? 0
    : most === least
      ? 4
      : 1 + Math.round((3 * (value - least)) / (most - least));

/**
 * A value per day as a grid: a row per weekday from Monday, a column per week, the last `weeks`
 * weeks up to `end`. Days in `selected`, such as the leaderboard's period, are outlined. Each day says its value in a tooltip and to screen readers; the grid is one tab stop, and
 * arrow keys move between days.
 */
export function CalendarHeatmap({
  values,
  end,
  weeks = 15,
  selected,
  color,
  label,
  describe,
}: {
  values: ReadonlyMap<IsoDate, number>;
  end: IsoDate;
  weeks?: number;
  /** First and last day to outline. */
  selected?: readonly [IsoDate, IsoDate];
  /** The hue of the ramp: a player's color, or grey for the group. */
  color?: string;
  /** The grid's name for screen readers. */
  label: string;
  /** What one day's value means, as "10 results". */
  describe: (value: number) => string;
}) {
  const last = Temporal.PlainDate.from(end);
  const first = last.subtract({ days: last.dayOfWeek - 1, weeks: weeks - 1 });
  const start = first.toString();
  const shown = [...values].filter(([date]) => date >= start && date <= end).map(([, v]) => v);
  const least = Math.min(...shown);
  const most = Math.max(...shown);
  const [focused, setFocused] = useState(end);

  const move = (event: KeyboardEvent) => {
    const step = MOVES[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = Temporal.PlainDate.from(focused).add({ days: step }).toString();
    if (next < start || next > end) return;
    setFocused(next);
    event.currentTarget
      .closest("table")
      ?.querySelector<HTMLElement>(`[data-date="${next}"]`)
      ?.focus();
  };

  return (
    <div className="player" style={color ? playerStyle(color) : GROUP_STYLE}>
      <TooltipProvider>
        <table
          aria-label={label}
          // Squares at most 28px wide, so a week or a month is not stretched across the page.
          style={{ maxWidth: 16 + weeks * 28 }}
          className="w-full table-fixed border-separate border-spacing-[3px]"
        >
          {/* A month's name over its first week, so the columns read as weeks. Each day's own
              label has its date, so screen readers skip these. */}
          <thead aria-hidden="true" className="text-[10px] text-muted-foreground">
            <tr>
              <td aria-hidden="true" className="w-4" />
              {Array.from({ length: weeks }, (_, week) => {
                // Over the week that holds a month's 1st, by the week's Sunday, and over the
                // first week unless the next one has a name.
                const sunday = first.add({ weeks: week, days: WEEKDAYS.length - 1 });
                const named =
                  sunday.day <= WEEKDAYS.length ||
                  (week === 0 && (weeks === 1 || sunday.add({ weeks: 1 }).day > WEEKDAYS.length));
                return (
                  <td key={week} className="overflow-visible p-0 whitespace-nowrap">
                    {named && sunday.toLocaleString("en-US", { month: "short" })}
                  </td>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {WEEKDAYS.map(({ letter, name }, weekday) => (
              <tr key={name}>
                {/* Each weekday's initial, so the rows read as days. */}
                <th
                  scope="row"
                  className="p-0 pr-1 text-left text-[10px] font-normal text-muted-foreground"
                >
                  <span aria-hidden="true">{letter}</span>
                  <span className="sr-only">{name}</span>
                </th>
                {Array.from({ length: weeks }, (__, week) => {
                  const date = first.add({ weeks: week, days: weekday }).toString();
                  // Days after the last are left blank.
                  if (date > end) return <td key={date} aria-hidden="true" />;
                  const value = values.get(date);
                  const inSelection =
                    selected !== undefined && date >= selected[0] && date <= selected[1];
                  const text = `${formatDay(date)}: ${value === undefined ? "no results" : describe(value)}`;
                  return (
                    <td key={date} className="p-0">
                      <Tooltip>
                        <TooltipTrigger
                          data-date={date}
                          tabIndex={date === focused ? 0 : -1}
                          aria-label={inSelection ? `${text}, selected` : text}
                          onFocus={() => setFocused(date)}
                          onKeyDown={move}
                          className={`block h-4 w-full rounded-[3px] outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring ${inSelection ? "ring-2 ring-foreground" : ""} ${LEVELS[levelOf(value, least, most)]}`}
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
