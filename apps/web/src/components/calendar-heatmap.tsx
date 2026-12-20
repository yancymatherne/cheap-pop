"use client";

import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Temporal, formatDay, formatMonth, type IsoDate } from "@cheap-pop/core";
import { DefaultTooltipContent } from "recharts";
import { TOOLTIP_STYLE } from "@/lib/chart-tooltip";
import { GROUP_STYLE, playerStyle } from "@/lib/player-color";
import { WEEKDAYS } from "@cheap-pop/stats";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  createTooltipHandle,
} from "./ui/tooltip";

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

/** A day drawn in one player's color, named: the champion calendar's days. */
export interface NamedDay {
  color: string;
  name: string;
}

/** A value per day on one hue's ramp, or each day in its own player's color with a name. */
type Shading =
  | {
      values: ReadonlyMap<IsoDate, number>;
      /** What one day's value means, as "10 results". */
      describe: (value: number) => string;
      /** The hue of the ramp: a player's color, or grey for the group. */
      color?: string;
      named?: never;
    }
  | {
      named: ReadonlyMap<IsoDate, NamedDay>;
      /** What a day with no name says, as "no champion". */
      unnamed: string;
      values?: never;
    };

/**
 * A value per day as a grid: a row per weekday from Monday, a column per week, the last `weeks`
 * weeks up to `end`. Days in `selected`, such as the leaderboard's period, are outlined. Each
 * day says its value to screen readers, and in a tooltip on hover, focus or a tap; the grid is
 * one tab stop, and arrow keys move between days. With `named`, each day is drawn in its own
 * player's color instead of on a ramp, says that player's name, and the legend lists the names.
 */
export function CalendarHeatmap({
  end,
  weeks,
  selected,
  label,
  ...shading
}: {
  end: IsoDate;
  weeks: number;
  /** First and last day to outline. */
  selected?: readonly [IsoDate, IsoDate];
  /** The grid's name for screen readers. */
  label: string;
} & Shading) {
  const last = Temporal.PlainDate.from(end);
  const first = last.subtract({ days: last.dayOfWeek - 1, weeks: weeks - 1 });
  const start = first.toString();
  const values = shading.values ?? new Map<IsoDate, number>();
  const color = shading.values ? shading.color : undefined;
  const shown = [...values].filter(([date]) => date >= start && date <= end).map(([, v]) => v);
  const least = Math.min(...shown);
  const most = Math.max(...shown);
  // One day's look and words: its own player's color and name, or its step on the ramp.
  const dayOf = (date: IsoDate) => {
    if (shading.named) {
      const day = shading.named.get(date);
      return day
        ? {
            className: "player bg-(--player)",
            style: playerStyle(day.color),
            text: day.name,
            hue: day.color,
          }
        : { className: LEVELS[0], text: shading.unnamed };
    }
    const value = values.get(date);
    return {
      className: LEVELS[levelOf(value, least, most)],
      text: value === undefined ? "no results" : shading.describe(value),
    };
  };
  // The legend: each name once, newest first, or the ramp from less to more.
  const names = shading.named
    ? [
        ...new Map(
          [...shading.named]
            .filter(([date]) => date >= start && date <= end)
            .toReversed()
            .map(([, day]) => [day.name, day]),
        ).values(),
      ]
    : [];
  const [focused, setFocused] = useState(end);
  // One tooltip for the grid, so a tap on another day moves it there.
  const [tooltip] = useState(() =>
    createTooltipHandle<{ day: string; value: string; hue?: string }>(),
  );
  const ids = useId();

  // Base UI's tooltip ignores touch, so a tap opens it. A drag that scrolls ends in
  // pointercancel, not pointerup, so it opens nothing.
  const tap = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") tooltip.open(event.currentTarget.id);
  };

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
                    {named &&
                      formatMonth(sunday.toString(), {
                        // The year marks where the weeks cross into a new one.
                        year: week > 0 && sunday.subtract({ weeks: 1 }).year !== sunday.year,
                      })}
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
                  const look = dayOf(date);
                  const inSelection =
                    selected !== undefined && date >= selected[0] && date <= selected[1];
                  const tip = {
                    day: formatDay(date, end),
                    value: look.text,
                    ...(look.hue && { hue: look.hue }),
                  };
                  const text = `${tip.day}: ${tip.value}`;
                  return (
                    <td key={date} className="p-0">
                      <TooltipTrigger
                        handle={tooltip}
                        payload={tip}
                        id={`${ids}-${date}`}
                        data-date={date}
                        tabIndex={date === focused ? 0 : -1}
                        aria-label={inSelection ? `${text}, selected` : text}
                        onFocus={() => setFocused(date)}
                        onKeyDown={move}
                        onPointerUp={tap}
                        // Or the tap's own click would close what the tap opened.
                        closeOnClick={false}
                        style={look.style}
                        className={`block h-4 w-full rounded-[3px] outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring ${inSelection ? "ring-2 ring-foreground" : ""} ${look.className}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <Tooltip handle={tooltip}>
          {({ payload }) => (
            // Outside the grid, so it carries the hue itself: the day's own, or the grid's.
            <TooltipContent
              className="player"
              style={
                payload?.hue ? playerStyle(payload.hue) : color ? playerStyle(color) : GROUP_STYLE
              }
            >
              <DefaultTooltipContent
                label={payload?.day}
                payload={[
                  {
                    value: payload?.value,
                    graphicalItemId: "day",
                    color: "var(--player)",
                  },
                ]}
                contentStyle={TOOLTIP_STYLE}
              />
            </TooltipContent>
          )}
        </Tooltip>
      </TooltipProvider>
      {shading.named ? (
        // Each name as text beside its color, so a day's player reads without color too.
        <ul className="mt-2 flex flex-wrap justify-end gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          {names.map((day) => (
            <li key={day.name} className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className="player size-2.5 rounded-[2px] bg-(--player)"
                style={playerStyle(day.color)}
              />
              {day.name}
            </li>
          ))}
        </ul>
      ) : (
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
      )}
    </div>
  );
}
