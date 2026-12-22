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
  const found: Return[] = [];
  for (const [player, theirs] of Map.groupBy(results, (result) => result.player)) {
    let previous: IsoDate | undefined;
    for (const date of new Set(theirs.map((result) => result.date).toSorted())) {
      if (previous) {
        const away = Temporal.PlainDate.from(previous).until(date).days - 1;
        if (away >= DAYS_AWAY_FOR_RETURN) found.push({ player, date, away });
      }
      previous = date;
    }
  }
  return found.toSorted((a, b) => compareText(a.date, b.date));
}

/** Your first result after 30 or more days without one. */
export const surpriseReturn = defineBadge({
  id: "surprise-return",
  name: "Surprise Return",
  icon: "👋",
  rule: "Your first result after 30 days or more without one.",
  kind: "once",
  evaluate: (facts) =>
    returns(facts.results).map(({ player, date, away }) => ({
      player,
      earnedOn: date,
      detail: `back after ${away} days`,
    })),
});
