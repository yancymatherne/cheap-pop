import { describe, expect, test } from "vitest";
import { apart, type Vision } from "./color-vision";
import { PLAYER_PALETTE, playerShades } from "./palette";

const lightness = (hex: string) =>
  [1, 3, 5].reduce((sum, i) => sum + Number.parseInt(hex.slice(i, i + 2), 16), 0);

describe("playerShades", () => {
  test("finds a published color's dark shade, in any case", () => {
    expect(playerShades("#0072b2")).toMatchObject({ light: "#0072B2", dark: "#4291DE" });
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

// How far apart every two player colors must look (OKLab × 100, about 2 just noticeable).
// Red-green deficiencies first, as one of the group has one (ADR-001); tritan is rarer.
const MINIMUM: [Vision, number][] = [
  ["normal", 10],
  ["protan", 10],
  ["deutan", 10],
  ["tritan", 6],
];

describe("player colors stay apart", () => {
  for (const theme of ["light", "dark"] as const) {
    for (const [vision, minimum] of MINIMUM) {
      test(`${theme}, ${vision}: every pair at least ${minimum} apart`, () => {
        const colors = PLAYER_PALETTE.map((shades) => shades[theme]);
        const close = colors.flatMap((a, i) =>
          colors
            .slice(i + 1)
            .filter((b) => apart(a, b, vision) < minimum)
            .map((b) => `${a}/${b} ${apart(a, b, vision).toFixed(1)}`),
        );
        expect(close).toEqual([]);
      });
    }
  }
});
