import type { Result } from "@cheap-pop/core";
import { z } from "zod";
import { count, gameId, isoDate, playerId, year } from "./fields";
import { SCHEMA_VERSION } from "./version";

/** One step of a result. See `Round` in `@cheap-pop/core`. */
export const roundSchema = z.strictObject({
  value: z.number().optional(),
  max: z.number().optional(),
  /** Usually a single emoji; 16 characters leaves room for multi-part emoji. */
  tier: z.string().min(1).max(16).optional(),
});

const metaPrimitive = z.union([z.string().max(40), z.number(), z.boolean()]);

/**
 * Game-specific extras: a flat object of primitives or short lists of primitives.
 * Deliberately narrow, because it is the one open-ended field in the published data.
 */
export const metaSchema = z.record(
  z.string().regex(/^[a-z][A-Za-z0-9]{0,29}$/, "Expected a camelCase key"),
  z.union([metaPrimitive, z.array(metaPrimitive).max(20)]),
);

const resultFields = z.strictObject({
  date: isoDate,
  game: gameId,
  /** A puzzle number as text, or the puzzle date for dated games. */
  puzzle: z
    .string()
    .regex(/^(?:[0-9]{1,6}|[0-9]{4}-[0-9]{2}-[0-9]{2})$/, "Expected a number or a date"),
  player: playerId,
  raw: z.string().min(1).max(40),
  points: z.number().min(0).max(100),
  solved: z.boolean(),
  perfect: z.boolean(),
  attempts: count.optional(),
  timeSec: z.number().min(0).optional(),
  hints: count.optional(),
  rounds: z.array(roundSchema).max(50).optional(),
  meta: metaSchema.optional(),
});

/**
 * One player's result for one puzzle. See `Result` in `@cheap-pop/core`.
 *
 * A dated game's puzzle is its date, so a date-shaped `puzzle` must equal `date`.
 */
export const resultSchema = resultFields.refine(
  (result) => !result.puzzle.includes("-") || result.puzzle === result.date,
  {
    path: ["puzzle"],
    message: "A puzzle written as a date must equal the result's date",
  },
) satisfies z.ZodType<Result>;

/**
 * What a result takes from the share a game read, checked before the share is placed, so
 * a share that cannot be published is dropped on its own instead of failing the publish.
 * Fields a share has beyond these, such as where it sits in the message, are ignored.
 */
export const publishedShareSchema = z.object(
  resultFields.pick({
    raw: true,
    solved: true,
    perfect: true,
    attempts: true,
    timeSec: true,
    hints: true,
    rounds: true,
    meta: true,
  }).shape,
);

/**
 * `data/game-results-<year>.json`: every result whose puzzle date falls in that year.
 *
 * Rejects a result dated in another year, and a second result for the same player and
 * puzzle, since each player has at most one.
 */
export const gameResultsFileSchema = z
  .strictObject({
    kind: z.literal("game-results"),
    year: year,
    schemaVersion: z.literal(SCHEMA_VERSION),
    results: z.array(resultSchema),
  })
  .superRefine((file, ctx) => {
    const seen = new Set<string>();
    file.results.forEach((result, index) => {
      if (!result.date.startsWith(`${file.year}-`)) {
        ctx.addIssue({
          code: "custom",
          path: ["results", index, "date"],
          message: `A result dated ${result.date} does not belong in the ${file.year} file`,
        });
      }
      const key = `${result.game}|${result.puzzle}|${result.player}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: "custom",
          path: ["results", index],
          message: `Duplicate result for ${result.player} on ${result.game} puzzle ${result.puzzle}`,
        });
      }
      seen.add(key);
    });
  });

/** The contents of a `data/game-results-<year>.json` file. */
export type GameResultsFile = z.infer<typeof gameResultsFileSchema>;
