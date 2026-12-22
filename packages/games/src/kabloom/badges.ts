import { defineBadge, tallyAwards, type Result } from "@cheap-pop/core";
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
export const speedClimber = defineBadge({
  id: "speed-climber",
  name: "Speed Climber",
  icon: "⏱️",
  kind: "tiered",
  evaluate: ({ results }) =>
    tallyAwards(
      results.filter(speedClimb),
      (times) =>
        `The top in ${SPEED_CLIMB_SEC} seconds or less${times === 1 ? "" : `, ${times} times`}`,
    ),
});
