import type { Result, Scope } from "@cheap-pop/core";

/** The results a metric's scope covers: one player's, one game's, a span of dates. */
export const inScope = <T extends Pick<Result, "player" | "game" | "date">>(
  results: readonly T[],
  { player, game, from, to }: Scope,
): T[] =>
  results.filter(
    (result) =>
      (player === undefined || result.player === player) &&
      (game === undefined || result.game === game) &&
      (from === undefined || result.date >= from) &&
      (to === undefined || result.date <= to),
  );
