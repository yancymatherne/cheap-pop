import { Temporal, defineBadge, type Award, type IsoDate, type PlayerId } from "@cheap-pop/core";
import { standingsByDay } from "../belt";

/** Days in a row as the day's best. */
export const MONSTER_HEEL_DAYS = 30;

/** The day's best 30 days in a row. */
export const monsterHeel = defineBadge({
  id: "monster-heel",
  name: "Monster Heel",
  icon: "👹",
  rule: "The day's best 30 days in a row.",
  kind: "once",
  evaluate(facts) {
    const awards: Award[] = [];
    let holder: PlayerId | undefined;
    let days = 0;
    let last: IsoDate | undefined;
    for (const { date, best } of standingsByDay(facts.results)) {
      const nextDay = last && Temporal.PlainDate.from(last).add({ days: 1 }).toString() === date;
      days = best && best === holder && nextDay ? days + 1 : 1;
      holder = best;
      last = date;
      if (holder && days === MONSTER_HEEL_DAYS) {
        awards.push({ player: holder, earnedOn: date, detail: `${days} days in a row` });
      }
    }
    return awards;
  },
});
