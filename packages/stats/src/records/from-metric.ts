import {
  Temporal,
  defineRecord,
  formatDay,
  type Entry,
  type Metric,
  type RecordDef,
} from "@cheap-pop/core";
import { latestDate, periodKey } from "../periods";
import { inScope } from "../scope";

/**
 * A record built from a metric: its best value for one player in one week, Monday to
 * Sunday. A week is entered on its Sunday, once the data reaches it, so a week still being
 * played never holds the record. A player needs the metric's `minGames` results that week.
 * The detail names the week by its Monday, in place of the date: "week of Oct 12".
 */
export function bestWeek(metric: Metric, format?: RecordDef["format"]): RecordDef {
  return defineRecord({
    id: `best-weekly-${metric.id}`,
    label: `Best weekly ${metric.label}`,
    better: metric.better,
    ...(format && { format }),
    candidates(facts) {
      const latest = latestDate(facts.results);
      const weeks = new Map<string, Set<string>>();
      for (const result of facts.results) {
        const week = periodKey("week", result.date);
        weeks.set(week, (weeks.get(week) ?? new Set()).add(result.player));
      }
      return [...weeks].flatMap(([from, players]) => {
        const to = Temporal.PlainDate.from(from).add({ days: 6 }).toString();
        if (to > latest) return [];
        return [...players].flatMap((player): Entry[] => {
          const scope = { player, from, to };
          if (inScope(facts.results, scope).length < (metric.minGames ?? 1)) return [];
          const value = metric.compute(facts, scope);
          const detail = `week of ${formatDay(from, latest)}`;
          return value === null ? [] : [{ player, value, date: to, detail }];
        });
      });
    },
  });
}
