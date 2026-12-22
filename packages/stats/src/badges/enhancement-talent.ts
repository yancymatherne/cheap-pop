import { count, defineBadge, type Award, type PlayerId } from "@cheap-pop/core";
import { puzzleDays, type PuzzleDay } from "../belt";

/** Puzzles shared with others that a day needs. */
export const ENHANCEMENT_TALENT_PUZZLES = 3;

/**
 * The puzzles `player` shared with others on the day, `mine` being their points on each, or 0
 * unless they were last on each.
 */
function lastOnAll(day: PuzzleDay, player: PlayerId, mine: ReadonlyMap<string, number>): number {
  let shared = 0;
  for (const [puzzle, points] of mine) {
    let others = 0;
    for (const [other, theirs] of day) {
      const against = other === player ? undefined : theirs.get(puzzle);
      if (against === undefined) continue;
      if (against <= points) return 0;
      others += 1;
    }
    if (others > 0) shared += 1;
  }
  return shared;
}

/** Last on every puzzle you shared with others in a day, at least 3: you made everyone look good. */
export const enhancementTalent = defineBadge({
  id: "enhancement-talent",
  name: "Enhancement Talent",
  icon: "🎁",
  rule: "Last on every puzzle you shared in a day, at least 3: you made everyone look good.",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    for (const [date, day] of puzzleDays(facts.results)) {
      for (const [player, mine] of day) {
        const shared = lastOnAll(day, player, mine);
        if (shared >= ENHANCEMENT_TALENT_PUZZLES) {
          awards.push({ player, earnedOn: date, detail: `last on ${count(shared, "puzzle")}` });
        }
      }
    }
    return awards;
  },
});
