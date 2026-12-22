import { defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { CATEGORIES } from "./parse";

/** Solve a Revealed in every category, like holding every title: earned on the last one. */
export const grandSlam = defineBadge({
  id: "grand-slam",
  name: "Grand Slam",
  icon: "🎖️",
  rule: "Solve Revealed in every category.",
  kind: "once",
  evaluate({ results }) {
    const solved = new Map<PlayerId, Set<string>>();
    const awards: Award[] = [];
    const inOrder = results
      .filter((result) => result.game === "revealed" && result.solved)
      .toSorted((a, b) => a.date.localeCompare(b.date));
    for (const result of inOrder) {
      const category = result.meta?.category;
      if (typeof category !== "string" || !CATEGORIES.has(category)) continue;
      const categories = solved.get(result.player) ?? new Set();
      solved.set(result.player, categories.add(category));
      if (categories.size === CATEGORIES.size) {
        awards.push({ player: result.player, earnedOn: result.date, detail: "Every category" });
      }
    }
    return awards;
  },
});
