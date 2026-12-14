import { defineGame } from "../define";
import { calibrated } from "../points";
import { parse, type DigitPartyMeta } from "./parse";

/**
 * Higher is better: the percent of the day's best possible score, since raw points are
 * not comparable across days. Points and botch follow ADR-003. Perfect is 100%.
 */
export default defineGame<DigitPartyMeta>({
  id: "digit-party",
  name: "digit.party",
  url: "https://digit.party/",
  tags: ["numbers", "logic"],
  puzzle: { kind: "numbered", epoch: "2023-04-04", epochNumber: 1 },
  better: "higher",
  parse,
  ...calibrated<DigitPartyMeta>({
    version: 2,
    average: 88.21,
    standardDeviation: 7.96,
    better: "higher",
    value: (share) => share.meta?.percent,
  }),
  score: { label: "percent of the day's best", of: (result) => result.meta?.percent },
});
