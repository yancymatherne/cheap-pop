import { cn } from "cn";
import type { Period } from "@cheap-pop/stats";

const PERIODS: { period: Period; name: string }[] = [
  { period: "day", name: "Day" },
  { period: "week", name: "Week" },
  { period: "month", name: "Month" },
  { period: "all", name: "All" },
];

/** Day, week, month or all time, as one row of buttons (research/03, Leaderboards). */
export function PeriodPicker({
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
export function PeriodStepper({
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
