import {
  Temporal,
  compareText,
  count,
  defineBadge,
  type Award,
  type GameId,
  type IsoDate,
} from "@cheap-pop/core";

/** Days back a game counts as active: anyone posted it in the last 30 days. */
export const IRON_MAN_DAYS = 30;
/** Active games a day needs, so the first days, with few games yet, do not count. */
export const IRON_MAN_GAMES = 5;

/** A result in every game anyone posted in the last 30 days, all on one day, at least 5 games. */
export const ironMan = defineBadge({
  id: "iron-man",
  name: "Iron Man",
  icon: "🦾",
  rule: "A result in every game played lately, all on one day, at least 5 games.",
  kind: "once",
  evaluate(facts) {
    const lastSeen = new Map<GameId, IsoDate>();
    const awards: Award[] = [];
    for (const [date, results] of [...Map.groupBy(facts.results, (r) => r.date)].toSorted(
      ([a], [b]) => compareText(a, b),
    )) {
      for (const result of results) lastSeen.set(result.game, date);
      const since = Temporal.PlainDate.from(date)
        .subtract({ days: IRON_MAN_DAYS - 1 })
        .toString();
      const active = [...lastSeen].filter(([, seen]) => seen >= since).map(([game]) => game);
      if (active.length < IRON_MAN_GAMES) continue;
      for (const [player, theirs] of Map.groupBy(results, (r) => r.player)) {
        const played = new Set(theirs.map((result) => result.game));
        if (active.every((game) => played.has(game))) {
          awards.push({ player, earnedOn: date, detail: `all ${count(active.length, "game")}` });
        }
      }
    }
    return awards;
  },
});
