import { compareText, defineRecord, type Entry } from "@cheap-pop/core";

/**
 * The most perfect results in a row in one game, by puzzle date. Any other result in that
 * game ends the run; days without one do not. Each perfect result is an entry.
 */
export const perfectRun = defineRecord({
  id: "perfect-run",
  label: "Perfects in a row",
  better: "higher",
  candidates(facts) {
    const sorted = facts.results.toSorted(
      (a, b) =>
        compareText(a.player, b.player) ||
        compareText(a.game, b.game) ||
        compareText(a.date, b.date),
    );
    const entries: Entry[] = [];
    let run = 0;
    for (const [index, result] of sorted.entries()) {
      const before = sorted[index - 1];
      const same = before?.player === result.player && before.game === result.game;
      run = result.perfect ? (same ? run : 0) + 1 : 0;
      if (run > 0) {
        const game = facts.context.games.find((known) => known.id === result.game);
        entries.push({
          player: result.player,
          value: run,
          date: result.date,
          game: result.game,
          detail: game?.name ?? result.game,
        });
      }
    }
    return entries;
  },
});
