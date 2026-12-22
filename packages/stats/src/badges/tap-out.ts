import { compareText, defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { gameName } from "../puzzles";

/** Your first failed puzzle. */
export const tapOut = defineBadge({
  id: "tap-out",
  name: "Tap Out",
  icon: "🏳️",
  rule: "Your first failed puzzle.",
  kind: "once",
  evaluate(facts) {
    const tapped = new Set<PlayerId>();
    const awards: Award[] = [];
    for (const result of facts.results.toSorted((a, b) => compareText(a.date, b.date))) {
      if (result.solved || tapped.has(result.player)) continue;
      tapped.add(result.player);
      awards.push({
        player: result.player,
        earnedOn: result.date,
        detail: `failed ${gameName(result.game)}`,
      });
    }
    return awards;
  },
});
