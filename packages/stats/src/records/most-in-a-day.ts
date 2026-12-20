import { defineRecord, type IsoDate, type PlayerId } from "@cheap-pop/core";

/** The most results one player has on one puzzle date. */
export const mostInADay = defineRecord({
  id: "most-in-a-day",
  label: "Most results in one day",
  better: "higher",
  candidates(facts) {
    const counts = new Map<string, { player: PlayerId; date: IsoDate; value: number }>();
    for (const { player, date } of facts.results) {
      const key = `${player}|${date}`;
      const entry = counts.get(key) ?? { player, date, value: 0 };
      counts.set(key, { ...entry, value: entry.value + 1 });
    }
    return [...counts.values()];
  },
});
