import { describe, expect, test } from "vitest";
import { PLAYER_PALETTE, playerShades } from "./palette";

const lightness = (hex: string) =>
  [1, 3, 5].reduce((sum, i) => sum + Number.parseInt(hex.slice(i, i + 2), 16), 0);

describe("playerShades", () => {
  test("finds a published color's dark shade, in any case", () => {
    expect(playerShades("#0072b2")).toMatchObject({ light: "#0072B2", dark: "#3D9BE0" });
  });

  test("uses an unknown color as is in both themes", () => {
    expect(playerShades("#123456")).toMatchObject({ light: "#123456", dark: "#123456" });
  });

  test("every dark shade is lighter than its light one", () => {
    for (const shades of PLAYER_PALETTE) {
      expect(lightness(shades.dark)).toBeGreaterThan(lightness(shades.light));
    }
  });
});
