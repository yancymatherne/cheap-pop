/**
 * How a color looks with a color vision deficiency, and how far apart two colors look: for
 * checking that player colors stay distinguishable (ADR-001). Full-severity simulation from
 * Machado, Oliveira and Fernandes (2009), in linear sRGB; distance in OKLab, times 100, so
 * about 2 is just noticeable.
 */

export type Vision = "normal" | "protan" | "deutan" | "tritan";

type Matrix = readonly [readonly number[], readonly number[], readonly number[]];

const SIMULATION: Record<Vision, Matrix> = {
  normal: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const linear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const toLinear = (hex: string): number[] =>
  [1, 3, 5].map((i) => linear(Number.parseInt(hex.slice(i, i + 2), 16) / 255));

function toOklab([r = 0, g = 0, b = 0]: number[]): [number, number, number] {
  const l = Math.cbrt(0.41222147 * r + 0.53633254 * g + 0.05144599 * b);
  const m = Math.cbrt(0.2119035 * r + 0.68069955 * g + 0.10739696 * b);
  const s = Math.cbrt(0.08830246 * r + 0.28171884 * g + 0.6299787 * b);
  return [
    0.21045426 * l + 0.79361779 * m - 0.00407205 * s,
    1.9779985 * l - 2.42859221 * m + 0.45059371 * s,
    0.02590404 * l + 0.78277177 * m - 0.80867577 * s,
  ];
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A `#RRGGBB` color as seen with `vision`, in OKLab. */
function seen(hex: string, vision: Vision): [number, number, number] {
  const color = toLinear(hex);
  const mix = (row: readonly number[]) =>
    clamp(row.reduce((sum, weight, i) => sum + weight * (color[i] ?? 0), 0));
  return toOklab(SIMULATION[vision].map(mix));
}

/** How far apart two `#RRGGBB` colors look with `vision`: OKLab distance times 100. */
export function apart(a: string, b: string, vision: Vision): number {
  const [x, y] = [seen(a, vision), seen(b, vision)];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}
