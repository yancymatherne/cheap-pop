/** Made-up data that the registry tests run every badge and record on. */
import { Temporal, type Facts, type Result } from "@cheap-pop/core";

const GAMES = ["geosports", "maptap", "connections", "wordle", "mini"];
const BONUS = ["bonus", "extra", "spare", "side", "more"];
const PLAYERS = ["p_ann", "p_ben", "p_cat", "p_dan", "p_eve"];

/** Whether a player sits out day `n`. */
function skips(p: number, n: number): boolean {
  // Eve is a guest: she plays one day, when everyone else does too.
  if (p === 4) return n !== 75;
  // Ann plays every day but one, so her streak ends and Ben's, unbroken from day 20, passes it.
  if (p === 0) return n === 50;
  if (p === 1 && n >= 20) return false;
  // Dan is away from day 25 to day 59, then back every day for a while.
  if (p === 3 && n >= 25 && n < 70) return n < 60;
  return (n * 7 + p * 13) % (4 + p) === 0;
}

/**
 * A made-up season of 120 days. Players skip days and games in patterns, points vary, and
 * a result of 70 or more counts as perfect, so streaks, runs, tiers and weekly ratings all
 * come up, each record changes hands at least once, one reign lasts weeks, and one player
 * returns after a long time away, and a new game arrives late.
 */
export function season(): Facts {
  const results: Result[] = [];
  for (let n = 0; n < 120; n++) {
    const date = Temporal.PlainDate.from("2026-09-01").add({ days: n }).toString();
    for (const [p, player] of PLAYERS.entries()) {
      if (skips(p, n)) continue;
      // On day 90 Cat plays every game and five more: ten results, the most anyone has in a day.
      const binge = p === 2 && n === 90;
      for (const [g, game] of (binge ? [...GAMES, ...BONUS] : GAMES).entries()) {
        // Ben is unbeatable from day 60 to 94 and plays every game, so he holds the belt for
        // weeks and is the day's best day after day.
        const hot = p === 1 && n >= 60 && n < 95;
        if (!binge && !hot && (n + p + g) % 3 === 0 && g > 0) continue;
        // Dan comes back cold and loses every puzzle for ten days.
        const cold = p === 3 && n >= 60 && n < 70;
        const points = hot ? 100 : cold ? 0 : (n * 37 + p * 53 + g * 11) % 101;
        results.push({
          date,
          game,
          puzzle: date,
          player,
          raw: `${points}`,
          points,
          solved: points > 10,
          perfect: points >= 70,
          // Connections counts rows: four groups and up to three mistakes.
          ...(game === "connections" && { attempts: 4 + (n % 4) }),
        });
      }
    }
  }
  // A new game on day 100: Ann has the best score that day, and Cat the next, her first try.
  for (const [n, player, points] of [
    [100, "p_ann", 90],
    [100, "p_ben", 40],
    [101, "p_ann", 50],
    [101, "p_cat", 95],
  ] as const) {
    const date = Temporal.PlainDate.from("2026-09-01").add({ days: n }).toString();
    results.push({
      date,
      game: "late",
      puzzle: date,
      player,
      raw: `${points}`,
      points,
      solved: true,
      perfect: false,
    });
  }
  const chatDays = results
    .filter((result) => result.game === "geosports")
    // Ann talks the most, so a week's chat has a clear leader.
    .map(({ date, player }) => ({ date, player, messages: player === "p_ann" ? 3 : 2, media: 1 }));
  // Ann posted the late game first.
  const late = {
    id: "late",
    name: "Late",
    url: "https://example.com/late",
    tags: [],
    pointsVersion: 1,
    firstPost: {
      player: "p_ann",
      date: Temporal.PlainDate.from("2026-09-01").add({ days: 100 }).toString(),
    },
  };
  return { results, chatDays, context: { players: [], games: [late] } };
}
