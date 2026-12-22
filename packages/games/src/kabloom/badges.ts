import { defineBadge, tallyAwards, type Result, listed, TALLY_TIERS } from "@cheap-pop/core";
import { QUESTIONS } from "./parse";

/** The most seconds a climb to the top can take and still count as fast. */
export const SPEED_CLIMB_SEC = 30;

/** Whether a result reached the top within {@link SPEED_CLIMB_SEC}. */
const speedClimb = (result: Result) =>
  result.game === "kabloom" &&
  result.meta?.score === QUESTIONS &&
  result.timeSec !== undefined &&
  result.timeSec <= SPEED_CLIMB_SEC;

/**
 * The top in 30 seconds or less, under 4 seconds a question out of the 25 each allows. Set
 * hard on purpose, from the owner's 0:45 that was faster than 91%. Only shares with the time
 * line (#57 on) can earn it. Counted to the usual tiers.
 */
export const quickCount = defineBadge({
  // The ID is from the badge's first name, Speed Climber, kept so awards already earned stay.
  id: "speed-climber",
  name: "Quick Count",
  icon: "⏱️",
  rule: `The top of Kabloom in ${SPEED_CLIMB_SEC} seconds or less, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(speedClimb),
      (times) =>
        `The top in ${SPEED_CLIMB_SEC} seconds or less${times === 1 ? "" : `, ${times} times`}`,
    ),
});

/** The share of that day's climbers to the top a climb must beat. */
export const ONE_PERCENT_FASTER_THAN = 99;

/** Whether a result reached the top faster than {@link ONE_PERCENT_FASTER_THAN}% of the day's. */
const topOnePercent = (result: Result) => {
  const fasterThan = result.meta?.fasterThan;
  return (
    result.game === "kabloom" &&
    typeof fasterThan === "number" &&
    fasterThan >= ONE_PERCENT_FASTER_THAN
  );
};

/**
 * The top faster than 99% of everyone who reached it that day, by the share's own time line:
 * against all of Kabloom's players, not just the group. Counted to the usual tiers.
 */
export const generationalTalent = defineBadge({
  // The ID is from the badge's first name, One Percenter, kept so awards already earned stay.
  id: "one-percenter",
  name: "Generational Talent",
  icon: "🚀",
  rule: `The top of Kabloom faster than ${ONE_PERCENT_FASTER_THAN}% of that day's climbers, tiers at ${listed(TALLY_TIERS)}.`,
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(topOnePercent),
      (times) =>
        `The top faster than ${ONE_PERCENT_FASTER_THAN}% of the day's climbers${times === 1 ? "" : `, ${times} times`}`,
    ),
});
