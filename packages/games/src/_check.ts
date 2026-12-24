/**
 * The checks every registered game must pass, run by `registry.test.ts`.
 *
 * What gets published about a game is checked against the published `gameSchema`, so
 * the rules live in one place. Points, the game's own score and what a share publishes are
 * checked on every share its fixtures produce.
 */
import { gameSchema, publishedShareSchema } from "@cheap-pop/schema";
import type { GameDef } from "./define";

/**
 * Lists what is wrong with a game, or nothing.
 *
 * @param texts - Normalized message texts to parse, usually the game's fixtures.
 */
export function gameProblems(game: GameDef, texts: readonly string[]): string[] {
  const { id, name, url, tags } = game;
  const pointsVersion = game.points.version;
  const problems = (
    gameSchema.safeParse({ id, name, url, tags, pointsVersion }).error?.issues ?? []
  ).map((issue) => `${issue.path.join(".")}: ${issue.message}`);

  for (const text of texts) {
    for (const share of game.parse(text)) {
      for (const issue of publishedShareSchema.safeParse(share).error?.issues ?? []) {
        problems.push(`${issue.path.join(".")}: ${issue.message} for "${share.raw}"`);
      }
      const points = game.points.of(share);
      if (!(points >= 0 && points <= 100)) {
        problems.push(`points must be 0 to 100, got ${points} for "${share.raw}"`);
      }
      const score = game.score.of(share);
      if (score !== undefined && !Number.isFinite(score)) {
        problems.push(`score must be a number or undefined, got ${score} for "${share.raw}"`);
      }
      // A page's caption says when fails are left out of the average; it must not miss one.
      if (score === undefined && !share.solved && !game.score.failsLeftOut) {
        problems.push(`score gives a fail no number, so set score.failsLeftOut: "${share.raw}"`);
      }
    }
  }
  return problems;
}
