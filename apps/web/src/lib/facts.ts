import type { Facts, Result } from "@cheap-pop/core";
import type { Manifest } from "@cheap-pop/schema";

/**
 * The facts badges and records are computed from. Chat stats are not loaded yet, so no
 * badge that counts chat can be earned here; the badge set (#222) loads them when one does.
 */
export const siteFacts = (
  results: readonly Result[],
  manifest: Pick<Manifest, "players" | "games">,
): Facts => ({
  results: [...results],
  chatDays: [],
  context: { players: manifest.players, games: manifest.games },
});

/**
 * `compute`, run once per results list: the data client keeps one list per data load, so
 * badges and records are worked out once however many pages ask (ADR-007).
 */
export function oncePerLoad<T, A extends unknown[]>(
  compute: (results: readonly Result[], ...rest: A) => T,
): (results: readonly Result[], ...rest: A) => T {
  const computed = new WeakMap<readonly Result[], T>();
  return (results, ...rest) => {
    if (!computed.has(results)) computed.set(results, compute(results, ...rest));
    return computed.get(results)!;
  };
}
