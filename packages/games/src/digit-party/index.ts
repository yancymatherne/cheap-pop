import { defineGame } from "../define";
import { outOf } from "../points";
import { parse, type DigitPartyMeta } from "./parse";

/**
 * Higher is better: the percent of the day's best possible score, since raw points are
 * not comparable across days. Points are that percent (ADR-004). Perfect is 100%.
 */
export default defineGame<DigitPartyMeta>({
  id: "digit-party",
  name: "digit.party",
  icon: "🔢",
  url: "https://digit.party/",
  tags: ["numbers", "logic"],
  puzzle: { kind: "numbered", epoch: "2023-04-04", epochNumber: 1 },
  better: "higher",
  cannotFail: true,
  parse,
  points: { version: 3, of: (share) => outOf(share.meta?.percent ?? 0, 100) },
  score: { label: "percent of the day's best", of: (result) => result.meta?.percent },
});
