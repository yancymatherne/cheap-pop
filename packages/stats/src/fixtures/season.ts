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

/** Day `n` of the season. */
const seasonDay = (n: number) => Temporal.PlainDate.from("2026-09-01").add({ days: n }).toString();

/** Cat's perfect result in `game` on day `n`, for the showcase at the season's end. */
const shown = (n: number, game: string, extra: Partial<Result>): Result => ({
  date: seasonDay(n),
  game,
  puzzle: seasonDay(n),
  player: "p_cat",
  raw: "",
  points: 100,
  solved: true,
  perfect: true,
  ...extra,
});

/** Rounds with these tiers. */
const rounds = (tiers: string[]) => tiers.map((tier) => ({ tier }));

/**
 * A made-up season of 120 days. Players skip days and games in patterns, points vary, and
 * a result of 70 or more counts as perfect, so streaks, runs, tiers and weekly ratings all
 * come up, each record changes hands at least once, one reign lasts three months, and one player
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
        // Ben is unbeatable from day 20 to 111 and plays every game, so he holds the belt for
        // three months and is the day's best day after day.
        const hot = p === 1 && n >= 20 && n < 112;
        // On day 115 Cat plays three games only and wins them all, against Ann and Dan on four:
        // the day's best on fewer puzzles.
        const handicap = p === 2 && n === 115;
        if (handicap) {
          if (!["geosports", "maptap", "wordle"].includes(game)) continue;
        } else if (!binge && !hot && (n + p + g) % 3 === 0 && g > 0) continue;
        // Dan comes back cold and loses every puzzle for ten days.
        const cold = p === 3 && n >= 60 && n < 70;
        const points = hot || handicap ? 100 : cold ? 0 : (n * 37 + p * 53 + g * 11) % 101;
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
  // On day 120 Ann is the day's best, beating Cat and Dan on games d to f, but Ben rolls
  // her up 2–1 on games a to c.
  const last = Temporal.PlainDate.from("2026-09-01").add({ days: 120 }).toString();
  for (const [player, game, points] of [
    ["p_ann", "a", 90],
    ["p_ann", "b", 90],
    ["p_ann", "c", 10],
    ["p_ben", "a", 91],
    ["p_ben", "b", 10],
    ["p_ben", "c", 11],
    ...["d", "e", "f"].flatMap((other): [string, string, number][] => [
      ["p_ann", other, 90],
      ["p_cat", other, 10],
      ["p_dan", other, 10],
    ]),
  ] satisfies [string, string, number][]) {
    results.push({
      date: last,
      game,
      puzzle: last,
      player,
      raw: `${points}`,
      points,
      solved: true,
      perfect: false,
    });
  }
  // The day after, only Ann and Ben play, and Ben wins their title match 2–1.
  const cage = Temporal.PlainDate.from("2026-09-01").add({ days: 121 }).toString();
  for (const [player, game, points] of [
    ["p_ann", "a", 90],
    ["p_ann", "b", 10],
    ["p_ann", "c", 10],
    ["p_ben", "a", 10],
    ["p_ben", "b", 90],
    ["p_ben", "c", 90],
  ] satisfies [string, string, number][]) {
    results.push({
      date: cage,
      game,
      puzzle: cage,
      player,
      raw: `${points}`,
      points,
      solved: true,
      perfect: false,
    });
  }
  // From day 122 Cat shows off in every registered game, earning each game's own badges and
  // its Perfect badge: on the first day a perfect result in each, then a Revealed a day until
  // she has solved one in every category.
  results.push(
    shown(122, "connections", {
      meta: { mistakes: 0, groupOrder: ["purple", "blue", "green", "yellow"] },
    }),
    ...(
      [
        ["geosports", "🏆"],
        ["geohistory", "📜"],
        ["geoscreen", "🎬"],
      ] as const
    ).map(([game, theme]) =>
      shown(122, game, { rounds: rounds(Array(5).fill(theme)), meta: { score: 1000 } }),
    ),
    shown(122, "maptap", {
      rounds: Array.from({ length: 5 }, () => ({ value: 100, max: 100 })),
      meta: { score: 1000 },
    }),
    shown(122, "krillion", { rounds: rounds(Array(7).fill("🏮")), meta: { score: 595 } }),
    shown(123, "krillion", {
      perfect: false,
      rounds: rounds(["🌟", "🏮", "🏮", "🦑", "🦑", "🦑", "🦑"]),
      meta: { score: 510 },
    }),
    shown(122, "tightrope", { rounds: rounds(Array(9).fill("✅")), meta: { score: 2450 } }),
    shown(122, "the-loop", { attempts: 1 }),
    shown(122, "two-minute-drill", { meta: { betterThan: 100, beatCoach: true } }),
    shown(122, "minute-cryptic", { hints: 0, meta: { slots: 11 } }),
    shown(123, "minute-cryptic", { hints: 11, perfect: false, points: 0, meta: { slots: 11 } }),
    shown(122, "qb-dimes", { meta: { rating: 158.3, dimes: 5, picks: 0, title: "Hall of Fame" } }),
    shown(123, "qb-dimes", {
      perfect: false,
      points: 30,
      meta: { rating: 47.5, dimes: 0, picks: 2, title: "Scout team" },
    }),
    shown(122, "closest-to-the-pin", {
      rounds: Array.from({ length: 3 }, () => ({ value: 100, max: 100 })),
      meta: { score: 300 },
    }),
    shown(123, "closest-to-the-pin", {
      perfect: false,
      points: 38,
      rounds: [0, 37, 76].map((value) => ({ value, max: 100 })),
      meta: { score: 113 },
    }),
    shown(122, "no-huddle", { attempts: 2, meta: { yards: 65, houseCalls: 1 } }),
    shown(123, "no-huddle", {
      solved: false,
      perfect: false,
      points: 0,
      meta: { yards: 0, houseCalls: 0 },
    }),
    shown(122, "stat-sharks", { meta: { score: 10, statistic: "Hits" } }),
    shown(123, "stat-sharks", { perfect: false, points: 0, meta: { score: 0, statistic: "Hits" } }),
    shown(122, "time-machine", { attempts: 1 }),
    shown(122, "moolbak", { attempts: 1, meta: { depth: 100, category: "Geography" } }),
    shown(123, "moolbak", {
      attempts: 6,
      perfect: false,
      points: 50,
      meta: { depth: 50, category: "Geography" },
    }),
    shown(122, "wordle", { attempts: 1, meta: { hardMode: false } }),
    shown(122, "digit-party", { meta: { points: 50, percent: 100 } }),
    shown(122, "catfishing", { rounds: rounds(Array(10).fill("🐈")), meta: { score: 10 } }),
    shown(122, "kabloom", {
      rounds: rounds(Array(8).fill("⭐")),
      timeSec: 28,
      meta: { score: 8, fasterThan: 99 },
    }),
    ...[
      "Person",
      "Place",
      "Animals & Nature",
      "Science & Tech",
      "Arts & Culture",
      "History & Society",
    ].map((category, day) => shown(122 + day, "revealed", { meta: { reveals: 0, category } })),
  );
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
