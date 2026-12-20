/**
 * Belt records (ADR-008), from the title history. Each grows one day or one reign at a time,
 * so each step is an entry on its own day, and the history up to a day never depends on
 * later days.
 */
import { count, defineRecord, type Entry, type Facts } from "@cheap-pop/core";
import { daysHeld, titleHistory } from "../belt";
import { latestDate } from "../periods";

const history = (facts: Facts) => ({
  reigns: titleHistory(facts.results),
  latest: latestDate(facts.results),
});

/** The longest single reign: an entry for each day a reign grows. */
export const longestReign = defineRecord({
  id: "longest-reign",
  label: "Longest reign",
  better: "higher",
  format: (days) => count(days, "day"),
  candidates(facts) {
    const { reigns, latest } = history(facts);
    return reigns.flatMap((reign) =>
      daysHeld(reign, latest).map((date, index) => ({
        player: reign.player,
        date,
        value: index + 1,
      })),
    );
  },
});

/** The most reigns: an entry on the first day of each, counting that player's so far. */
export const mostReigns = defineRecord({
  id: "most-reigns",
  label: "Most reigns",
  better: "higher",
  format: (reigns) => count(reigns, "reign"),
  candidates(facts) {
    const held = new Map<string, number>();
    return history(facts).reigns.map((reign): Entry => {
      const value = (held.get(reign.player) ?? 0) + 1;
      held.set(reign.player, value);
      return { player: reign.player, date: reign.from, value };
    });
  },
});

/** The most days as champion, over every reign: an entry for each day held. */
export const mostDaysAsChampion = defineRecord({
  id: "most-days-as-champion",
  label: "Most days as champion",
  better: "higher",
  format: (days) => count(days, "day"),
  candidates(facts) {
    const { reigns, latest } = history(facts);
    const total = new Map<string, number>();
    return reigns.flatMap((reign) =>
      daysHeld(reign, latest).map((date): Entry => {
        const value = (total.get(reign.player) ?? 0) + 1;
        total.set(reign.player, value);
        return { player: reign.player, date, value };
      }),
    );
  },
});
