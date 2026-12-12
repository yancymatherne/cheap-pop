import { defineGame } from "../define";
import { parse, type DigitPartyMeta } from "./parse";

/**
 * Higher is better: the percent of the day's best possible score, since raw points are
 * not comparable across days. Points, perfect and botch are provisional until the scoring
 * decision (CH-040): points are the percent, perfect is 100%, and a botch is under 70%,
 * about the bottom 2% of the group's results so far.
 */
export default defineGame<DigitPartyMeta>({
  id: "digit-party",
  name: "digit.party",
  url: "https://digit.party/",
  tags: ["numbers", "logic"],
  puzzle: { kind: "numbered", epoch: "2023-04-04", epochNumber: 1 },
  better: "higher",
  parse,
  points: { v: 1, of: (share) => share.meta?.percent ?? 0 },
  score: { label: "percent of the day's best", of: (result) => result.meta?.percent },
  botch: (share) => (share.meta?.percent ?? 0) < 70,
});
