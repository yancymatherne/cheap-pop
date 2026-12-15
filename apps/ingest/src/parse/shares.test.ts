import { isBotch } from "@cheap-pop/games";
import { describe, expect, test } from "vitest";
import { findShares, formatShares } from "./shares";

describe("findShares", () => {
  test("finds shares in text order and scores them", () => {
    const found = findShares(
      "Rough day\r\nGeoSports · Dec 8th\r\n719 / 1,000\r\n🟢🟢🟡🟡🔴\r\nwww.geosports.app\r\n\r\nGeoSports · Dec 9th\r\n512 / 1,000",
    );

    expect(
      found.map((f) => [
        f.game.id,
        f.share.raw,
        Math.round(f.points),
        isBotch({ solved: f.share.solved, points: f.points }),
      ]),
    ).toEqual([
      ["geosports", "719 / 1,000", 72, false],
      ["geosports", "512 / 1,000", 51, false],
    ]);
    expect(found[0]?.text).toBe("GeoSports · Dec 8th\n719 / 1,000\n🟢🟢🟡🟡🔴\nwww.geosports.app");
  });

  test("describes shares, or says there are none", () => {
    expect(formatShares([])).toBe("No shares found.");
    expect(formatShares(findShares("GeoSports · Dec 8th\n719 / 1,000"))).toContain(
      "puzzle   ????-12-08  (year comes from the post date)",
    );
  });
});
