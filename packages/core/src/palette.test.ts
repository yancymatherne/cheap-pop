import { describe, expect, test } from "vitest";
import { PLAYER_COLORS, PLAYER_PALETTE, playerShades } from "./palette";

const lightness = (hex: string) =>
  [1, 3, 5].reduce((sum, i) => sum + Number.parseInt(hex.slice(i, i + 2), 16), 0);

describe("playerShades", () => {
  test("finds a color by its name", () => {
    expect(playerShades("blue")).toMatchObject({ light: "#0072B2", dark: "#3D9BE0" });
  });

  test("still reads a hex published before names, in any case", () => {
    expect(playerShades("#0072b2")).toEqual(playerShades("blue"));
  });

  test("uses an unknown hex as is in both themes", () => {
    expect(playerShades("#123456")).toMatchObject({ light: "#123456", dark: "#123456" });
  });

  test("every dark shade is lighter than its light one", () => {
    for (const shades of PLAYER_PALETTE.values()) {
      expect(lightness(shades.dark)).toBeGreaterThan(lightness(shades.light));
    }
  });

  test("hands out colors in the order players have had them", () => {
    expect(PLAYER_COLORS).toEqual([
      "blue",
      "orange",
      "reddish-purple",
      "bluish-green",
      "sky-blue",
      "vermillion",
    ]);
  });
});
