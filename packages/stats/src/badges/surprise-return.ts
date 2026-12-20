import {
  Temporal,
  compareText,
  defineBadge,
  type IsoDate,
  type PlayerId,
  type Result,
} from "@cheap-pop/core";

/** Days without a result that make the next one a return. */
export const DAYS_AWAY_FOR_RETURN = 30;

/** A player's first result after 30 or more days without one. */
export interface Return {
  player: PlayerId;
  /** The day they posted again. */
  date: IsoDate;
  /** Days without a result before it. */
  away: number;
}

/** Every return, oldest first. */
export function returns(results: readonly Pick<Result, "player" | "date">[]): Return[] {
  const dates = Map.groupBy(results, (result) => result.player);
  return [...dates]
    .flatMap(([player, theirs]) => {
      const days = [...new Set(theirs.map((result) => result.date))].toSorted();
      return days.flatMap((date, index) => {
        if (index === 0) return [];
        const away = Temporal.PlainDate.from(days[index - 1]!).until(date).days - 1;
        return away >= DAYS_AWAY_FOR_RETURN ? [{ player, date, away }] : [];
      });
    })
    .toSorted((a, b) => compareText(a.date, b.date));
}

/** Your first result after 30 or more days without one. */
export const surpriseReturn = defineBadge({
  id: "surprise-return",
  name: "Surprise Return",
  icon: "👋",
  kind: "once",
  evaluate: (facts) =>
    returns(facts.results).map(({ player, date, away }) => ({
      player,
      earnedOn: date,
      detail: `back after ${away} days`,
    })),
});
