"use client";

import { useState } from "react";
import type { IsoDate, Result } from "@cheap-pop/core";
import { WEEKDAYS, inPeriod, periodKey, periodLabel, type Period } from "@cheap-pop/stats";
import { MEASURES, RECENT_WEEKS, coveredWeekdays, perDay, perWeekday } from "@/lib/activity";
import { CalendarHeatmap } from "../calendar-heatmap";
import { Section } from "../section";
import { atMostOneDecimal, orDash } from "@/lib/format";
import { useReadySiteData } from "@/lib/data/site-data";

const valueOrDash = orDash(atMostOneDecimal);

/**
 * Which days are busy, easy or hard (research/03): a value per puzzle date for the whole group
 * over the last 15 weeks, with the leaderboard's day, week or month outlined, and the same per
 * weekday over that period under it.
 */
export function GroupActivity({
  results,
  period,
  end,
}: {
  results: readonly Result[];
  period: Period;
  /** The last day of the leaderboard's period on show. */
  end: IsoDate;
}) {
  const { latest } = useReadySiteData();
  const [measureId, setMeasureId] = useState("results");
  const measure = MEASURES.find((option) => option.id === measureId) ?? MEASURES[0];

  // The weekdays cover the leaderboard's period, as its numbers do.
  const weekdays = perWeekday(inPeriod(results, period, end), measure);
  const covered = coveredWeekdays(period, end);

  return (
    <Section id="activity-heading" title="Group activity" aside={`Last ${RECENT_WEEKS} weeks`}>
      <fieldset className="grid grid-cols-3 rounded-lg bg-muted p-1">
        <legend className="sr-only">Show</legend>
        {MEASURES.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === measure.id}
            onClick={() => setMeasureId(option.id)}
            className={`h-8 rounded-md text-sm ${option.id === measure.id ? "bg-card font-semibold shadow-sm" : "text-muted-foreground"}`}
          >
            {option.name}
          </button>
        ))}
      </fieldset>
      <p className="text-sm text-muted-foreground">
        {measure.about}
        {period !== "all" && ` The leaderboard's ${period} is outlined.`}
      </p>
      <CalendarHeatmap
        values={perDay(results, measure)}
        end={latest}
        weeks={RECENT_WEEKS}
        selected={period === "all" ? undefined : [periodKey(period, end), end]}
        label={`The group's ${measure.name.toLowerCase()} per day`}
        describe={measure.describe}
      />
      <div>
        <h3 className="text-sm font-medium">
          By weekday · {periodLabel(period, periodKey(period, end), latest)}
        </h3>
        <ul className="mt-2 grid grid-cols-7 gap-1 text-center">
          {WEEKDAYS.map(({ letter, name }, weekday) => {
            const value = weekdays[weekday];
            const reached = covered[weekday];
            return (
              <li key={name} className="flex flex-col items-center gap-1">
                <span aria-hidden="true" className="text-[11px] text-muted-foreground">
                  {letter}
                </span>
                <span className="sr-only">{name}:</span>
                {/* A blank for a day the period has not reached; a dash for one with no results. */}
                <span className="text-sm font-semibold tabular-nums">
                  {reached && valueOrDash(value)}
                </span>
                {!reached && <span className="sr-only">not yet</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
