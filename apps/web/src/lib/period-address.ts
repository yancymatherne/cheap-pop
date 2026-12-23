import { Temporal, type IsoDate } from "@cheap-pop/core";
import { periodKey, type Period } from "@cheap-pop/stats";

/** The periods the address can name; all time is the address without one. */
const STEPPED: readonly Period[] = ["day", "week", "month"];

/**
 * The period key the address's `at` names, or the latest period's when it names none, an
 * invalid date or one past the data.
 */
function periodAt(period: Period, at: string | null, latest: IsoDate): string {
  if (at && /^\d{4}-\d{2}-\d{2}$/.test(at) && at <= latest) {
    try {
      return periodKey(period, Temporal.PlainDate.from(at, { overflow: "reject" }).toString());
    } catch {
      // Not a real date, such as Feb 31: the latest period instead.
    }
  }
  return periodKey(period, latest);
}

/**
 * The period a page's address names, `?period=` and `?at=`, for a page that keeps its period
 * there so a view can be shared: `fallback` without one, the latest of it without `at`.
 */
export function periodFromAddress(
  params: { get: (name: string) => string | null },
  latest: IsoDate,
  fallback: Period,
): { period: Period; key: string } {
  const named = STEPPED.find((option) => option === params.get("period"));
  const period = named ?? (params.get("period") === "all" ? "all" : fallback);
  return { period, key: periodAt(period, params.get("at"), latest) };
}
