/** Made-up data that the registry tests run every badge and record on. */
import { Temporal, type Facts, type Result } from "@cheap-pop/core";

const GAMES = ["geosports", "maptap", "connections", "wordle", "mini"];
const PLAYERS = ["p_ann", "p_ben", "p_cat", "p_dan"];

/** Whether a player sits out day `n`. */
function skips(p: number, n: number): boolean {
  // Ann plays every day but one, so her streak ends and Ben's, unbroken from day 20, passes it.
  if (p === 0) return n === 50;
  if (p === 1 && n >= 20) return false;
  return (n * 7 + p * 13) % (4 + p) === 0;
}

/**
 * A made-up season of 120 days. Players skip days and games in patterns, points vary, and
 * a result of 70 or more counts as perfect, so streaks, runs, tiers and weekly ratings all
 * come up, each record changes hands at least once, and one reign lasts weeks.
 */
export function season(): Facts {
  const results: Result[] = [];
  for (let n = 0; n < 120; n++) {
    const date = Temporal.PlainDate.from("2026-09-01").add({ days: n }).toString();
    for (const [p, player] of PLAYERS.entries()) {
      if (skips(p, n)) continue;
      // On day 90 Cat plays every game and one more, the most results anyone has in a day.
      const binge = p === 2 && n === 90;
      for (const [g, game] of (binge ? [...GAMES, "bonus"] : GAMES).entries()) {
        if (!binge && (n + p + g) % 3 === 0 && g > 0) continue;
        // Ben is unbeatable from day 60 to 94, so he holds the belt for weeks.
        const hot = p === 1 && n >= 60 && n < 95;
        const points = hot ? 100 : (n * 37 + p * 53 + g * 11) % 101;
        results.push({
          date,
          game,
          puzzle: date,
          player,
          raw: `${points}`,
          points,
          solved: points > 10,
          perfect: points >= 70,
        });
      }
    }
  }
  const chatDays = results
    .filter((result) => result.game === "geosports")
    .map((result) => ({ date: result.date, player: result.player, messages: 2, media: 1 }));
  return { results, chatDays, context: { players: [], games: [] } };
}
