import type { Player } from "@cheap-pop/core";

/**
 * Each player's line gets its own marker as well as its color, so the lines tell apart without
 * color (ADR-001); the same shape stands beside their name in the table.
 */
export const SHAPES = [
  "circle",
  "square",
  "triangle",
  "diamond",
  "triangle-down",
  "cross",
] as const;
export type Shape = (typeof SHAPES)[number];

const p = (points: number[][]) => `M${points.map(([x, y]) => `${x},${y}`).join("L")}Z`;

/** Each marker's outline around (0, 0), `r` from the centre. */
export const OUTLINES: Record<Shape, (r: number) => string> = {
  circle: (r) => `M${-r},0a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`,
  square: (r) => {
    const h = r * 0.85;
    return p([
      [-h, -h],
      [h, -h],
      [h, h],
      [-h, h],
    ]);
  },
  triangle: (r) =>
    p([
      [0, -r * 1.15],
      [r * 1.15, r * 0.92],
      [-r * 1.15, r * 0.92],
    ]),
  "triangle-down": (r) =>
    p([
      [0, r * 1.15],
      [r * 1.15, -r * 0.92],
      [-r * 1.15, -r * 0.92],
    ]),
  diamond: (r) =>
    p([
      [0, -r * 1.15],
      [r * 1.15, 0],
      [0, r * 1.15],
      [-r * 1.15, 0],
    ]),
  cross: (r) => {
    const c = r / 3;
    return p([
      [-c, -r],
      [c, -r],
      [c, -c],
      [r, -c],
      [r, c],
      [c, c],
      [c, r],
      [-c, r],
      [-c, c],
      [-r, c],
      [-r, -c],
      [-c, -c],
    ]);
  },
};

/** A line's marker at a point: Recharts clones it for each dot with `cx` and `cy`. */
export function Marker({
  cx,
  cy,
  shape,
  color,
}: {
  cx?: number;
  cy?: number;
  shape: Shape;
  color: string;
}) {
  if (cx === undefined || cy === undefined) return null;
  return <path d={OUTLINES[shape](3.5)} transform={`translate(${cx},${cy})`} fill={color} />;
}

/** The marker beside a name in the table, standing in for a legend; the group's is dashed. */
export function MarkerKey({
  shape,
  color,
  dashed,
}: {
  shape: Shape;
  color: string;
  dashed: boolean;
}) {
  return (
    <svg aria-hidden="true" viewBox="-6 -6 12 12" className="size-3 shrink-0">
      {dashed ? (
        <path d="M-6,0H6" stroke={color} strokeWidth={2} strokeDasharray="3 2" />
      ) : (
        <path d={OUTLINES[shape](4.5)} fill={color} />
      )}
    </svg>
  );
}

/**
 * A player's marker shape: by their place in the published list, the order their colors come
 * in, so a player has the same shape in every chart and every game.
 */
export function shapeOf(players: readonly Player[], id: string): Shape {
  const place = players.findIndex((player) => player.id === id);
  return SHAPES[Math.max(0, place) % SHAPES.length] ?? "circle";
}
