import { defineAchievement } from "@cheap-pop/core";
import { expect, test } from "vitest";
import { awardTitle } from "./awards";

const badge = (kind: "once" | "tiered" | "perPeriod") =>
  defineAchievement({ id: "streak", name: "On Fire", icon: "🔥", kind, evaluate: () => [] });

test("a tiered badge carries its rank in roman numerals; others keep their name", () => {
  expect(awardTitle(badge("tiered"), 1)).toBe("On Fire I");
  expect(awardTitle(badge("tiered"), 2)).toBe("On Fire II");
  expect(awardTitle(badge("once"), undefined)).toBe("On Fire");
  expect(awardTitle(badge("perPeriod"), 3)).toBe("On Fire");
});
