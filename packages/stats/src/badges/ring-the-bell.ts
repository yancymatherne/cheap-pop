import { defineBadge } from "@cheap-pop/core";
import { debuts, gameName } from "../puzzles";

/**
 * The first result ever posted for a game, after the warm-up: the game's first post, which ingest
 * publishes as its player and puzzle date, never a time (ADR-009). Earned once that result is in
 * the facts.
 */
export const ringTheBell = defineBadge({
  id: "ring-the-bell",
  name: "Ring the Bell",
  icon: "🔔",
  rule: "The first result ever posted for a game.",
  kind: "once",
  evaluate(facts) {
    const { pastWarmUp } = debuts(facts.results);
    return facts.context.games.flatMap(({ id, firstPost }) => {
      const posted =
        firstPost &&
        pastWarmUp(firstPost.date) &&
        facts.results.some(
          (result) =>
            result.game === id &&
            result.player === firstPost.player &&
            result.date === firstPost.date,
        );
      return posted
        ? [
            {
              player: firstPost.player,
              earnedOn: firstPost.date,
              detail: `first to post ${gameName(id)}`,
            },
          ]
        : [];
    });
  },
});
