import type { IsoDate } from "@cheap-pop/core";
import {
  nextPeriod,
  periodEnd,
  periodKey,
  periodLabel,
  previousPeriod,
  type Period,
} from "@cheap-pop/stats";
import { cn } from "cn";

/**
 * Which day, week, month or all time a page shows: the row of periods, and under it the one on
 * show between buttons to the one before and after, from the period of `first` to the latest.
 * A new period keeps the day on show in view, from a past week to its month, say. The page
 * keeps the choice and shows what `onShow` names.
 */
export function PeriodChooser({
  period,
  at,
  first,
  latest,
  onShow,
}: {
  period: Period;
  /** The key of the period on show. */
  at: string;
  /** The earliest date to step back to. */
  first: IsoDate;
  latest: IsoDate;
  onShow: (period: Period, at: string) => void;
}) {
  const earlier = previousPeriod(period, at);
  const later = nextPeriod(period, at);
  const end = periodEnd(period, at, latest);
  return (
    <div className="flex flex-col gap-1">
      <PeriodPicker period={period} onChoose={(chosen) => onShow(chosen, periodKey(chosen, end))} />
      {/* All time needs no stepper, and the picker already says it. */}
      {period !== "all" && (
        <PeriodStepper
          label={periodLabel(period, at, latest)}
          onPrevious={
            earlier && earlier >= periodKey(period, first)
              ? () => onShow(period, earlier)
              : undefined
          }
          onNext={
            later && later <= periodKey(period, latest) ? () => onShow(period, later) : undefined
          }
        />
      )}
    </div>
  );
}

const PERIODS: { period: Period; name: string }[] = [
  { period: "day", name: "Day" },
  { period: "week", name: "Week" },
  { period: "month", name: "Month" },
  { period: "all", name: "All" },
];

/** Day, week, month or all time, as one row of buttons (research/03, Leaderboards). */
function PeriodPicker({
  period,
  onChoose,
}: {
  period: Period;
  onChoose: (period: Period) => void;
}) {
  return (
    <fieldset className="grid grid-cols-4 rounded-lg bg-muted p-1">
      <legend className="sr-only">Period</legend>
      {PERIODS.map((option) => (
        <button
          key={option.period}
          type="button"
          aria-pressed={option.period === period}
          onClick={() => onChoose(option.period)}
          className={cn(
            "h-9 rounded-md text-sm",
            option.period === period ? "bg-card font-semibold shadow-sm" : "text-muted-foreground",
          )}
        >
          {option.name}
        </button>
      ))}
    </fieldset>
  );
}

/**
 * The period on show, between buttons to the one before and the one after: a button with nowhere
 * to go is disabled, and all time has neither.
 */
function PeriodStepper({
  label,
  onPrevious,
  onNext,
}: {
  label: string;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const step =
    "size-11 rounded-full text-lg hover:bg-muted disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex items-center justify-between gap-3">
      <button type="button" className={step} onClick={onPrevious} disabled={!onPrevious}>
        <span aria-hidden="true">‹</span>
        <span className="sr-only">Earlier</span>
      </button>
      <p aria-live="polite" className="text-sm font-semibold">
        {label}
      </p>
      <button type="button" className={step} onClick={onNext} disabled={!onNext}>
        <span aria-hidden="true">›</span>
        <span className="sr-only">Later</span>
      </button>
    </div>
  );
}
